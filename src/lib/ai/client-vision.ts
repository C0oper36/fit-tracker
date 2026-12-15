import {
  CLIENT_AI_PRESETS,
  getClientAiConfig,
  type ClientAiConfig,
} from './client-ai-config';
import type { z } from 'zod';
import {
  AiMealItemSchema,
  AiMealScanResponseSchema,
  parseAiJsonResponse,
} from './schemas';

export type AiMealItemOutput = z.infer<typeof AiMealItemSchema>;

export interface ClientMealScanInput {
  imageDataUrl?: string | null;
  contextPrompt?: string;
  signal?: AbortSignal;
}

export interface ClientRefineMealInput {
  items: Array<{
    name: string;
    grams: number;
    per100g: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
    };
  }>;
  refinePrompt: string;
  imageDataUrl?: string | null;
  signal?: AbortSignal;
}

function normalizeEndpoint(baseUrl: string): string {
  const clean = baseUrl.trim().replace(/\/+$/, '');
  return clean.endsWith('/chat/completions') ? clean : `${clean}/chat/completions`;
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/.exec(dataUrl.trim());
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

function buildScanPrompt(
  hasImage: boolean,
  contextPrompt: string,
  canteenOilCalibration: boolean
): string {
  const lines = [
    '你是一个专业的中国营养师与中餐/食堂餐食识别助手。请直接输出合法 JSON，不要输出任何 Markdown 代码块以外的解释文字。',
    hasImage
      ? '请将图片中的餐食拆解为互不重叠的食材/菜品组件（复合菜品请拆开主食、肉类、蔬菜、酱汁与烹调油，避免重复计算）。'
      : '请根据用户描述将餐食拆解为互不重叠的食材/菜品组件（复合菜品请拆开主食、肉类、蔬菜、酱汁与烹调油，避免重复计算）。',
    '所有菜品/食材名称请使用简洁准确的中文（如“去皮卤鸡腿”、“蒸白米饭”、“清炒西兰花”）。',
    canteenOilCalibration
      ? '【中国高校食堂/外卖隐形油校准】：中式炒菜、盖浇饭、麻辣烫通常存在较多烹调油或勾芡；除非用户明确备注“水煮/清蒸/去皮/涮水/无油”，否则请在对应炒菜脂肪中合理计入隐形烹调油（或单独拆出“烹调植物油”约5-12g）。'
      : '',
    contextPrompt
      ? `【用户补充说明（以此为准）】："${contextPrompt}"。请严格采纳用户的克重、部位、去皮/少油/吃半碗等修正条件。`
      : '',
    '每个组件必须包含：name（中文名称）、grams（克数 > 0）、per100g（每100g的 calories, protein, carbs, fat, fiber），以及 microsPer100g（常见微量营养素估计值，如 sodiumMg, potassiumMg, calciumMg, ironMg, saturatedFatG, sugarG）。',
    '请严格返回如下结构的单个 JSON 对象（顶层必须是包含 "items" 数组的对象）：',
    '{"items":[{"name":"去皮卤鸡腿","grams":140,"per100g":{"calories":155,"protein":24.5,"carbs":1.2,"fat":5.2,"fiber":0},"microsPer100g":{"sodiumMg":420,"potassiumMg":240,"ironMg":1.1,"saturatedFatG":1.4}}]}',
  ];
  return lines.filter(Boolean).join('\n');
}

function buildRefinePrompt(
  items: ClientRefineMealInput['items'],
  refinePrompt: string,
  hasImage: boolean
): string {
  return [
    '你是一个专业的中国营养师。请根据用户的补充修正指令，更新当前的餐食组件列表，并直接输出合法 JSON。',
    hasImage ? '可结合随附的餐食照片核对分量与食材。' : '',
    `当前已识别的餐食组件 JSON：\n${JSON.stringify({ items })}`,
    `用户的修正指令："${refinePrompt}"`,
    '请保留未被修改的组件，按用户要求增删或调整克数、去皮/减半/少油等营养素，返回相同格式的单个 JSON 对象：{"items":[...]}。',
  ]
    .filter(Boolean)
    .join('\n\n');
}

async function callOpenAiCompatibleVision(
  cfg: ClientAiConfig,
  promptText: string,
  imageDataUrl?: string | null,
  signal?: AbortSignal
): Promise<string> {
  const endpoint = normalizeEndpoint(cfg.baseUrl);
  const content: Array<Record<string, unknown>> = [{ type: 'text', text: promptText }];
  if (imageDataUrl && imageDataUrl.trim()) {
    content.push({
      type: 'image_url',
      image_url: { url: imageDataUrl.trim() },
    });
  }

  const body: Record<string, unknown> = {
    model: cfg.model.trim(),
    messages: [{ role: 'user', content }],
    temperature: 0.1,
    max_tokens: 4096,
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey.trim()}`,
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `模型接口请求失败 (${res.status})：${errText.slice(0, 200) || res.statusText}`
    );
  }

  const json = (await res.json()) as {
    choices?: Array<{
      message?: {
        content?: string | Array<{ text?: string }>;
        reasoning_content?: string;
      };
      finish_reason?: string;
    }>;
    error?: { message?: string };
  };
  if (json.error?.message) {
    throw new Error(json.error.message);
  }
  const msg = json.choices?.[0]?.message;
  const msgContent = msg?.content;
  let text = '';
  if (typeof msgContent === 'string') {
    text = msgContent.trim();
  } else if (Array.isArray(msgContent)) {
    text = msgContent.map((c) => c.text ?? '').join('\n').trim();
  }
  if (!text && typeof msg?.reasoning_content === 'string') {
    const braceIdx = msg.reasoning_content.lastIndexOf('{"items"');
    if (braceIdx !== -1) {
      text = msg.reasoning_content.slice(braceIdx).trim();
    }
  }
  if (!text) {
    const finishReason = json.choices?.[0]?.finish_reason ?? 'unknown';
    throw new Error(
      `模型返回内容为空（模型：${cfg.model}，finish_reason：${finishReason}）。若为思考型模型或不支持识图，建议改用「智谱 glm-4v-flash」或「通义千问 qwen-vl-plus」。`
    );
  }
  return text;
}

async function callGeminiVision(
  cfg: ClientAiConfig,
  promptText: string,
  imageDataUrl?: string | null,
  signal?: AbortSignal
): Promise<string> {
  const base = cfg.baseUrl.trim().replace(/\/+$/, '');
  const model = cfg.model.trim().replace(/^models\//, '');
  const endpoint = `${base}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey.trim())}`;

  const parts: Array<Record<string, unknown>> = [{ text: promptText }];
  if (imageDataUrl && imageDataUrl.trim()) {
    const parsed = parseDataUrl(imageDataUrl);
    if (parsed) {
      parts.push({
        inline_data: {
          mime_type: parsed.mimeType,
          data: parsed.base64,
        },
      });
    }
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 2400,
        responseMimeType: 'application/json',
      },
    }),
    signal,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `Gemini 接口请求失败 (${res.status})：${errText.slice(0, 200) || res.statusText}`
    );
  }

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    error?: { message?: string };
  };
  if (json.error?.message) {
    throw new Error(json.error.message);
  }
  const text = json.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('\n')
    .trim();
  if (!text) {
    throw new Error('Gemini 返回内容为空，请检查 API Key 或网络代理状态。');
  }
  return text;
}

async function invokeConfiguredVision(
  promptText: string,
  imageDataUrl?: string | null,
  signal?: AbortSignal
): Promise<AiMealItemOutput[]> {
  const cfg = getClientAiConfig();
  if (!cfg.apiKey.trim()) {
    throw new Error('尚未配置视觉大模型 API Key，请先到「设置 → AI 识图模型」中填写。');
  }
  if (!cfg.baseUrl.trim() || !cfg.model.trim()) {
    throw new Error('模型 Base URL 或模型名称不能为空，请检查设置。');
  }

  const preset = CLIENT_AI_PRESETS[cfg.provider];
  const isGemini =
    preset.apiFormat === 'gemini' ||
    cfg.baseUrl.toLowerCase().includes('generativelanguage.googleapis.com');

  const rawText = isGemini
    ? await callGeminiVision(cfg, promptText, imageDataUrl, signal)
    : await callOpenAiCompatibleVision(cfg, promptText, imageDataUrl, signal);

  const parsed = parseAiJsonResponse(rawText, AiMealScanResponseSchema);
  return parsed.items;
}

export async function clientScanMeal(
  input: ClientMealScanInput
): Promise<AiMealItemOutput[]> {
  const hasImage = Boolean(input.imageDataUrl && input.imageDataUrl.trim());
  const context = (input.contextPrompt ?? '').trim();
  if (!hasImage && !context) {
    throw new Error('请先拍照上传餐食照片，或输入文字描述。');
  }
  const cfg = getClientAiConfig();
  const prompt = buildScanPrompt(hasImage, context, cfg.canteenOilCalibration);
  return invokeConfiguredVision(prompt, input.imageDataUrl, input.signal);
}

export async function clientRefineMeal(
  input: ClientRefineMealInput
): Promise<AiMealItemOutput[]> {
  const refinePrompt = input.refinePrompt.trim();
  if (!refinePrompt) {
    throw new Error('请输入要修正的说明（例如：鸡腿去皮、米饭只吃一半）。');
  }
  const hasImage = Boolean(input.imageDataUrl && input.imageDataUrl.trim());
  const prompt = buildRefinePrompt(input.items, refinePrompt, hasImage);
  return invokeConfiguredVision(prompt, input.imageDataUrl, input.signal);
}

export async function clientTestAiConnection(
  overrideConfig?: ClientAiConfig
): Promise<{ ok: boolean; message: string }> {
  const cfg = overrideConfig ?? getClientAiConfig();
  if (!cfg.apiKey.trim() || !cfg.baseUrl.trim() || !cfg.model.trim()) {
    return { ok: false, message: '请先完整填写 Base URL、模型名称与 API Key。' };
  }
  const preset = CLIENT_AI_PRESETS[cfg.provider];
  const isGemini =
    preset.apiFormat === 'gemini' ||
    cfg.baseUrl.toLowerCase().includes('generativelanguage.googleapis.com');

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const reply = isGemini
      ? await callGeminiVision(cfg, '请只回复 OK', null, controller.signal)
      : await callOpenAiCompatibleVision(cfg, '请只回复 OK', null, controller.signal);
    clearTimeout(timer);
    return {
      ok: true,
      message: `连接成功！模型返回：${reply.slice(0, 40)}`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : '连接失败，请检查网络或 Key',
    };
  }
}
