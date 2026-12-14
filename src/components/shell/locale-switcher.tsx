"use client";

import React from "react";
import { Languages } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";
import { triggerHaptic } from "@/lib/motion";

export function LocaleSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useLocale();

  const toggle = () => {
    triggerHaptic(8);
    setLocale(locale === "zh" ? "en" : "zh");
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={locale === "zh" ? "Switch to English" : "切换为简体中文"}
        title={locale === "zh" ? "Switch to English" : "切换为简体中文"}
        className="touch-target tactile-press h-9 px-2.5 rounded-lg liquid-pill-glass inline-flex items-center gap-1.5 text-xs font-semibold text-foreground shrink-0"
      >
        <Languages className="w-3.5 h-3.5 text-[var(--macro-calories)]" aria-hidden="true" />
        <span>{locale === "zh" ? "中文" : "EN"}</span>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Language / 语言切换"
      className="inline-flex items-center rounded-lg bg-surface-sub border border-border p-0.5 shrink-0"
    >
      <button
        type="button"
        onClick={() => {
          triggerHaptic(6);
          setLocale("zh");
        }}
        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
          locale === "zh"
            ? "bg-foreground text-background"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        简体中文
      </button>
      <button
        type="button"
        onClick={() => {
          triggerHaptic(6);
          setLocale("en");
        }}
        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
          locale === "en"
            ? "bg-foreground text-background"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        English
      </button>
    </div>
  );
}
