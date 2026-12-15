"use client";

import React, { useState } from "react";
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import {
  CLIENT_AI_PRESETS,
  useClientAiConfig,
  type ClientAiProviderId,
} from "@/lib/ai/client-ai-config";
import { clientTestAiConnection } from "@/lib/ai/client-vision";
import { triggerHaptic } from "@/lib/motion";

const PROVIDER_ORDER: ClientAiProviderId[] = [
  "zhipu",
  "qwen",
  "deepseek",
  "doubao",
  "siliconflow",
  "gemini",
  "custom",
];

export function ClientAiConfigCard() {
  const { config, isConfigured, saveConfig } = useClientAiConfig();
  const [draft, setDraft] = useState(config);
  const [showKey, setShowKey] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const preset = CLIENT_AI_PRESETS[draft.provider];

  const handleSelectProvider = (providerId: ClientAiProviderId) => {
    triggerHaptic(6);
    const nextPreset = CLIENT_AI_PRESETS[providerId];
    setDraft((prev) => ({
      ...prev,
      provider: providerId,
      baseUrl:
        providerId === "custom"
          ? prev.baseUrl
          : nextPreset.defaultBaseUrl,
      model:
        providerId === "custom"
          ? prev.model
          : nextPreset.defaultModel,
    }));
    setTestResult(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(10);
    saveConfig(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleTest = async () => {
    triggerHaptic(8);
    saveConfig(draft);
    setTesting(true);
    setTestResult(null);
    const res = await clientTestAiConnection(draft);
    setTesting(false);
    setTestResult(res);
  };

  return (
    <section className="bg-card border border-border rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[var(--macro-calories)]/15 flex items-center justify-center text-[var(--macro-calories)] shrink-0">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground tracking-tight">
              AI 拍照识图模型设置（浏览器直连）
            </h2>
            <p className="text-xs text-muted-foreground">
              仅在你手动拍照或上传图片时调用，Key 仅保存在本机浏览器
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
            isConfigured
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-amber-500/15 text-amber-400"
          }`}
        >
          {isConfigured ? "已配置 Key" : "未填 Key"}
        </span>
      </div>

      {/* Provider selector */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-muted-foreground">
          选择视觉大模型渠道（国内模型在食堂用流量即可直连）
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PROVIDER_ORDER.map((id) => {
            const p = CLIENT_AI_PRESETS[id];
            const active = draft.provider === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectProvider(id)}
                className={`text-left rounded-lg border p-2.5 transition-colors ${
                  active
                    ? "border-[var(--macro-calories)] bg-[var(--macro-calories)]/10"
                    : "border-border bg-surface-sub hover:border-border-focus"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    {p.name}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-background/60 text-muted-foreground shrink-0">
                    {p.badge}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1 line-clamp-1">
                  {p.networkNote}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="client-ai-key"
              className="text-xs font-medium text-foreground"
            >
              API Key
            </label>
            {preset.keyUrl && (
              <a
                href={preset.keyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-[var(--macro-calories)] hover:underline"
              >
                <span>去申请 Key</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
          </div>
          <div className="relative">
            <input
              id="client-ai-key"
              type={showKey ? "text" : "password"}
              value={draft.apiKey}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, apiKey: e.target.value }))
              }
              placeholder={preset.keyHint}
              autoComplete="off"
              className="w-full h-10 rounded-lg bg-surface-sub border border-border px-3 pr-10 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[var(--macro-calories)]"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              aria-label={showKey ? "隐藏 Key" : "显示 Key"}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
            >
              {showKey ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="client-ai-model"
              className="text-xs font-medium text-foreground"
            >
              视觉模型名称
            </label>
            <input
              id="client-ai-model"
              type="text"
              value={draft.model}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, model: e.target.value }))
              }
              placeholder="例如 glm-4v-flash / qwen-vl-plus"
              className="w-full h-9 rounded-lg bg-surface-sub border border-border px-3 text-xs text-foreground focus:outline-none focus:border-[var(--macro-calories)]"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="client-ai-baseurl"
              className="text-xs font-medium text-foreground"
            >
              接口 Base URL
            </label>
            <input
              id="client-ai-baseurl"
              type="url"
              value={draft.baseUrl}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, baseUrl: e.target.value }))
              }
              placeholder="https://..."
              className="w-full h-9 rounded-lg bg-surface-sub border border-border px-3 text-xs text-foreground focus:outline-none focus:border-[var(--macro-calories)]"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 rounded-lg bg-surface-sub border border-border p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={draft.canteenOilCalibration}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                canteenOilCalibration: e.target.checked,
              }))
            }
            className="mt-0.5 rounded border-border accent-[var(--macro-calories)]"
          />
          <div className="text-xs">
            <div className="font-medium text-foreground">
              开启中国高校食堂 / 外卖隐形油校准（推荐）
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              识别炒菜、盖浇饭、麻辣烫时自动计入合理烹调油，避免热量低估导致掉秤慢；若你在备注里写“水煮/涮水”，AI 会自动减油。
            </div>
          </div>
        </label>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="submit"
            className="h-9 px-4 rounded-lg bg-[var(--macro-calories)] text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            保存设置到本机
          </button>
          <button
            type="button"
            disabled={testing}
            onClick={() => void handleTest()}
            className="h-9 px-3.5 rounded-lg bg-surface-sub border border-border text-xs font-medium text-foreground hover:border-border-focus disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>测试连通性</span>
          </button>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              已保存至手机本地
            </span>
          )}
        </div>

        {testResult && (
          <div
            className={`rounded-lg border px-3 py-2 text-xs flex items-start gap-2 ${
              testResult.ok
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-red-500/10 border-red-500/30 text-red-300"
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span className="break-all">{testResult.message}</span>
          </div>
        )}
      </form>

      <div className="flex items-start gap-2 text-[11px] text-muted-foreground pt-1 border-t border-border/60">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
        <span>
          隐私承诺：本应用不读取手机相册、健康或任何系统权限，仅在你点击拍照或选择单张照片时，将图片直接发送至你自选的模型接口。
        </span>
      </div>
    </section>
  );
}
