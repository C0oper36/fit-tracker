import * as React from 'react';

export type ClientAiProviderId =
  | 'zhipu'
  | 'qwen'
  | 'deepseek'
  | 'doubao'
  | 'siliconflow'
  | 'gemini'
  | 'custom';

export interface ClientAiProviderPreset {
  id: ClientAiProviderId;
  name: string;
  badge: string;
  networkNote: string;
  apiFormat: 'openai' | 'gemini';
  defaultBaseUrl: string;
  defaultModel: string;
  keyUrl: string;
  keyHint: string;
}

export const CLIENT_AI_PRESETS: Record<ClientAiProviderId, ClientAiProviderPreset> = {
  zhipu: {
    id: 'zhipu',
    name: '智谱 AI · GLM-4V',
    badge: '国内直连 · 有免费额度',
    networkNote: '食堂用手机流量直连，无需代理；glm-4v-flash 免费调用',
    apiFormat: 'openai',
    defaultBaseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    defaultModel: 'glm-4v-flash',
    keyUrl: 'https://open.bigmodel.cn/',
    keyHint: '在智谱开放平台控制台创建 API Key',
  },
  qwen: {
    id: 'qwen',
    name: '阿里百炼 · 通义千问 VL',
    badge: '国内直连 · 中餐识别强',
    networkNote: '食堂用手机流量直连，对中餐菜品与分量识别准确度高',
    apiFormat: 'openai',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-vl-plus',
    keyUrl: 'https://bailian.console.aliyun.com/',
    keyHint: '在阿里云百炼控制台开通并创建 API Key',
  },
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek · 视觉版',
    badge: '国内直连',
    networkNote: '需使用支持图像的模型（如 deepseek-flash），纯文本模型不支持识图',
    apiFormat: 'openai',
    defaultBaseUrl: 'https://api.deepseek.com',
    defaultModel: 'deepseek-flash',
    keyUrl: 'https://platform.deepseek.com/',
    keyHint: '在 DeepSeek 开放平台创建 API Key',
  },
  doubao: {
    id: 'doubao',
    name: '火山引擎 · 豆包视觉',
    badge: '国内直连',
    networkNote: '需在火山方舟创建推理接入点（Endpoint）或使用支持视觉的模型 ID',
    apiFormat: 'openai',
    defaultBaseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    defaultModel: 'doubao-1-5-vision-pro-32k-250115',
    keyUrl: 'https://console.volcengine.com/ark',
    keyHint: '填火山方舟 API Key 与视觉模型 ID / Endpoint ID',
  },
  siliconflow: {
    id: 'siliconflow',
    name: '硅基流动 · SiliconFlow',
    badge: '国内直连 · 聚合多模型',
    networkNote: '国内直连，支持 Qwen2.5-VL 等多种开源视觉模型',
    apiFormat: 'openai',
    defaultBaseUrl: 'https://api.siliconflow.cn/v1',
    defaultModel: 'Qwen/Qwen2.5-VL-72B-Instruct',
    keyUrl: 'https://cloud.siliconflow.cn/',
    keyHint: '在硅基流动控制台新建 API Key',
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    badge: '需科学上网 · 免费额度高',
    networkNote: '直接调用 Google Gemini REST API（若在食堂不开代理会超时）',
    apiFormat: 'gemini',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-2.5-flash',
    keyUrl: 'https://aistudio.google.com/apikey',
    keyHint: '在 Google AI Studio 免费生成 API Key（AIza 开头）',
  },
  custom: {
    id: 'custom',
    name: '自定义 OpenAI 兼容接口',
    badge: '自由配置',
    networkNote: '支持任何兼容 /v1/chat/completions 的视觉模型中转站或本地服务',
    apiFormat: 'openai',
    defaultBaseUrl: '',
    defaultModel: '',
    keyUrl: '',
    keyHint: '填写完整的 Base URL（含 /v1）、模型名与 API Key',
  },
};

export interface ClientAiConfig {
  provider: ClientAiProviderId;
  baseUrl: string;
  model: string;
  apiKey: string;
  canteenOilCalibration: boolean;
}

const STORAGE_KEY = 'opencalory_client_ai_config_v1';

const DEFAULT_CONFIG: ClientAiConfig = {
  provider: 'zhipu',
  baseUrl: CLIENT_AI_PRESETS.zhipu.defaultBaseUrl,
  model: CLIENT_AI_PRESETS.zhipu.defaultModel,
  apiKey: '',
  canteenOilCalibration: true,
};

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedConfig: ClientAiConfig = DEFAULT_CONFIG;

function readStoredConfig(): ClientAiConfig {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_CONFIG;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedConfig;
    cachedRaw = raw;
    if (!raw) {
      cachedConfig = DEFAULT_CONFIG;
      return cachedConfig;
    }
    const parsed = JSON.parse(raw) as Partial<ClientAiConfig>;
    const provider: ClientAiProviderId =
      parsed.provider && parsed.provider in CLIENT_AI_PRESETS
        ? parsed.provider
        : 'zhipu';
    const preset = CLIENT_AI_PRESETS[provider];
    cachedConfig = {
      provider,
      baseUrl:
        typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim()
          ? parsed.baseUrl.trim()
          : preset.defaultBaseUrl,
      model:
        typeof parsed.model === 'string' && parsed.model.trim()
          ? parsed.model.trim()
          : preset.defaultModel,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
      canteenOilCalibration:
        typeof parsed.canteenOilCalibration === 'boolean'
          ? parsed.canteenOilCalibration
          : true,
    };
    return cachedConfig;
  } catch {
    return DEFAULT_CONFIG;
  }
}

function notify(): void {
  for (const l of listeners) l();
}

export function getClientAiConfig(): ClientAiConfig {
  return readStoredConfig();
}

export function saveClientAiConfig(next: ClientAiConfig): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const clean: ClientAiConfig = {
    provider: next.provider,
    baseUrl: next.baseUrl.trim(),
    model: next.model.trim(),
    apiKey: next.apiKey.trim(),
    canteenOilCalibration: Boolean(next.canteenOilCalibration),
  };
  const serialized = JSON.stringify(clean);
  cachedRaw = serialized;
  cachedConfig = clean;
  window.localStorage.setItem(STORAGE_KEY, serialized);
  notify();
}

export function isClientAiConfigured(): boolean {
  const cfg = getClientAiConfig();
  return Boolean(cfg.apiKey.trim() && cfg.baseUrl.trim() && cfg.model.trim());
}

export function useClientAiConfig() {
  const subscribe = React.useCallback((listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === STORAGE_KEY) {
        cachedRaw = undefined;
        listener();
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', onStorage);
    }
    return () => {
      listeners.delete(listener);
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', onStorage);
      }
    };
  }, []);

  const config = React.useSyncExternalStore(
    subscribe,
    getClientAiConfig,
    () => DEFAULT_CONFIG
  );

  return {
    config,
    isConfigured: Boolean(config.apiKey && config.baseUrl && config.model),
    saveConfig: saveClientAiConfig,
  };
}
