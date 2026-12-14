import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getClientAiConfig,
  saveClientAiConfig,
  isClientAiConfigured,
  CLIENT_AI_PRESETS,
} from '../client-ai-config';
import { clientScanMeal, clientRefineMeal } from '../client-vision';

describe('client-ai-config & client-vision', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('defaults to zhipu domestic preset and persists saved key locally', () => {
    const initial = getClientAiConfig();
    expect(initial.provider).toBe('zhipu');
    expect(initial.canteenOilCalibration).toBe(true);
    expect(isClientAiConfigured()).toBe(false);

    saveClientAiConfig({
      provider: 'qwen',
      baseUrl: CLIENT_AI_PRESETS.qwen.defaultBaseUrl,
      model: CLIENT_AI_PRESETS.qwen.defaultModel,
      apiKey: 'sk-test-qwen-123',
      canteenOilCalibration: true,
    });

    expect(isClientAiConfigured()).toBe(true);
    expect(getClientAiConfig().model).toBe('qwen-vl-plus');
  });

  it('calls OpenAI-compatible vision endpoint and parses Chinese canteen meal JSON', async () => {
    saveClientAiConfig({
      provider: 'zhipu',
      baseUrl: CLIENT_AI_PRESETS.zhipu.defaultBaseUrl,
      model: 'glm-4v-flash',
      apiKey: 'zhipu-key',
      canteenOilCalibration: true,
    });

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                items: [
                  {
                    name: '去皮卤鸡腿',
                    grams: 140,
                    per100g: { calories: 155, protein: 24.5, carbs: 1.2, fat: 5.2, fiber: 0 },
                  },
                ],
              }),
            },
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const items = await clientScanMeal({
      imageDataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
      contextPrompt: '鸡腿去皮了',
    });

    expect(items).toHaveLength(1);
    expect(items[0].name).toBe('去皮卤鸡腿');
    expect(items[0].grams).toBe(140);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://open.bigmodel.cn/api/paas/v4/chat/completions');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer zhipu-key');
  });

  it('calls Gemini REST endpoint when gemini provider is selected', async () => {
    saveClientAiConfig({
      provider: 'gemini',
      baseUrl: CLIENT_AI_PRESETS.gemini.defaultBaseUrl,
      model: 'gemini-2.5-flash',
      apiKey: 'AIzaTestKey',
      canteenOilCalibration: true,
    });

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    items: [
                      {
                        name: '蒸白米饭',
                        grams: 100,
                        per100g: { calories: 116, protein: 2.6, carbs: 25.9, fat: 0.3, fiber: 0.3 },
                      },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const refined = await clientRefineMeal({
      items: [
        {
          name: '蒸白米饭',
          grams: 200,
          per100g: { calories: 116, protein: 2.6, carbs: 25.9, fat: 0.3, fiber: 0.3 },
        },
      ],
      refinePrompt: '米饭只吃一半',
    });

    expect(refined[0].grams).toBe(100);
    const [url] = mockFetch.mock.calls[0];
    expect(url).toContain('generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaTestKey');
  });
});
