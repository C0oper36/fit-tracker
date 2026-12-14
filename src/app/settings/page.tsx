"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell/app-shell";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { BackupPanel } from "@/components/settings/backup-panel";
import { GoalsCalculatorForm } from "@/components/settings/goals-calculator-form";
import { AiHealthStatusCard } from "@/components/settings/ai-health-status-card";
import { ClientAiConfigCard } from "@/components/settings/client-ai-config-card";
import { CentralDbStatusCard } from "@/components/settings/central-db-status-card";
import { FoodCatalogCard } from "@/components/settings/food-catalog-card";
import { SuiteBridgePanel } from "@/components/settings/suite-bridge-panel";
import { LocalOnlyCard } from "@/components/settings/local-only-card";
import { useLocalOnlyConfig } from "@/lib/config/local-only";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  PageStagger,
  ScrollReveal,
  StaggerItem,
} from "@/components/motion/motion-primitives";
import { triggerHaptic } from "@/lib/motion";
import { ArrowLeft, Moon, ShieldCheck, Database, Languages } from "lucide-react";
import { LocaleSwitcher } from "@/components/shell/locale-switcher";

type SettingsSectionTab = "targets" | "integrations" | "data";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsSectionTab>("integrations");
  const { isLocalOnly } = useLocalOnlyConfig();

  const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
    triggerHaptic(8);
    if (typeof window !== "undefined" && window.history.length > 1) {
      e.preventDefault();
      window.history.back();
    }
  };

  return (
    <AppShell>
      <PageStagger className="flex flex-col gap-5 sm:gap-6">
        <StaggerItem>
          <header className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <Link
                href="/"
                onClick={handleBack}
                aria-label="Back to previous page"
                className="touch-target lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg liquid-pill-glass text-xs font-semibold text-foreground"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>返回</span>
              </Link>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                设置与 AI 模型配置
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {isLocalOnly
                  ? "配置视觉大模型 API Key、每日热量目标与本地数据备份（数据仅存手机本地）"
                  : "配置视觉大模型 API Key、每日热量目标与数据备份"}
              </p>
            </div>
          </header>
        </StaggerItem>

        <StaggerItem className="lg:hidden">
          <SegmentedControl<SettingsSectionTab>
            role="tablist"
            ariaLabel="Settings sections"
            value={activeTab}
            onChange={(next) => {
              triggerHaptic(6);
              setActiveTab(next);
            }}
            className="w-full bg-surface-sub border border-border p-1"
            buttonClassName="flex-1 text-xs py-2"
            options={[
              { value: "integrations", label: "AI 模型与隐私" },
              { value: "targets", label: "热量目标" },
              { value: "data", label: "数据备份" },
            ]}
          />
        </StaggerItem>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          <StaggerItem
            className={`lg:col-span-7 space-y-4 sm:space-y-5 ${
              activeTab === "targets" ? "block" : "hidden lg:block"
            }`}
          >
            <GoalsCalculatorForm />

            <div className="rounded-xl bg-surface-sub border border-border px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-start gap-2 flex-1 min-w-0">
                <ShieldCheck
                  className="w-4 h-4 text-[var(--macro-carbs)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-foreground font-semibold">
                    Adherence-Neutral Analytics:
                  </strong>{" "}
                  Surplus intake stays neutral scientific telemetry—never red alerts.
                </span>
              </div>
              <div className="flex items-start gap-2 flex-1 min-w-0 sm:border-l sm:border-border sm:pl-3">
                <Database
                  className="w-4 h-4 text-[var(--macro-calories)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-foreground font-semibold">
                    Offline Storage &amp; Privacy:
                  </strong>{" "}
                  100% stored on-device in IndexedDB with optional cloud sync.
                </span>
              </div>
            </div>
          </StaggerItem>

          <ScrollReveal
            className={`lg:col-span-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5 items-start ${
              activeTab === "targets" ? "hidden lg:grid" : "grid"
            }`}
          >
            <section
              className={`bg-card border border-border rounded-xl p-4 sm:p-5 space-y-3 md:col-span-2 lg:col-span-1 ${
                activeTab === "integrations" || activeTab === "data" ? "block" : "hidden lg:block"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[var(--macro-calories)]/15 text-[var(--macro-calories)] flex items-center justify-center shrink-0">
                    <Languages className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-foreground tracking-tight">
                      界面语言 / Language
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      实时切换全应用简体中文 / English
                    </p>
                  </div>
                </div>
                <LocaleSwitcher />
              </div>
            </section>

            <section
              className={`bg-card border border-border rounded-xl p-4 sm:p-5 space-y-3 md:col-span-2 lg:col-span-1 ${
                activeTab === "data" ? "block" : "hidden lg:block"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[var(--macro-calories)]/15 text-[var(--macro-calories)] flex items-center justify-center shrink-0">
                    <Moon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-foreground tracking-tight">
                      Theme &amp; Appearance
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Dark, light, or match system
                    </p>
                  </div>
                </div>
                <ThemeSwitcher />
              </div>
            </section>

            {/* 浏览器直连 AI 视觉模型配置（无需后端，适配 GitHub Pages 静态 PWA） */}
            <div
              className={`md:col-span-2 lg:col-span-1 ${
                activeTab === "integrations" ? "block" : "hidden lg:block"
              }`}
            >
              <ClientAiConfigCard />
            </div>

            {/* openSuite Link (openLyft) — promoted into primary viewport */}
            <div
              className={`md:col-span-2 lg:col-span-1 ${
                activeTab === "integrations" ? "block" : "hidden lg:block"
              }`}
            >
              <SuiteBridgePanel />
            </div>

            {/* Local-Only Mode & Online Food Search Toggle */}
            <div
              className={`md:col-span-2 lg:col-span-1 ${
                activeTab === "integrations" ? "block" : "hidden lg:block"
              }`}
            >
              <LocalOnlyCard />
            </div>

            {/* Central Database Sync */}
            {!isLocalOnly && (
              <div className={activeTab === "integrations" ? "block" : "hidden lg:block"}>
                <CentralDbStatusCard />
              </div>
            )}

            {/* AI Vision & OCR Service */}
            {!isLocalOnly && (
              <div className={activeTab === "integrations" ? "block" : "hidden lg:block"}>
                <AiHealthStatusCard />
              </div>
            )}

            {/* Food Database Catalog, Importer & ODbL Attribution */}
            <div
              className={`md:col-span-2 lg:col-span-1 ${
                activeTab === "data" ? "block" : "hidden lg:block"
              }`}
            >
              <FoodCatalogCard />
            </div>

            {/* Data Backup & Restore */}
            <div
              className={`md:col-span-2 lg:col-span-1 ${
                activeTab === "data" ? "block" : "hidden lg:block"
              }`}
            >
              <BackupPanel />
            </div>
          </ScrollReveal>
        </div>
      </PageStagger>
    </AppShell>
  );
}
