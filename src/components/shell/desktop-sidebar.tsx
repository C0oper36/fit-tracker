"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Apple,
  TrendingUp,
  UtensilsCrossed,
  Settings,
  Dumbbell,
} from "lucide-react";
import { useLoggerStore } from "@/stores/logger-store";
import { triggerHaptic } from "@/lib/motion";
import { LocaleSwitcher } from "./locale-switcher";
import type { QuickActionType } from "./quick-action-dock";

export interface DesktopSidebarProps {
  onOpenQuickActions?: () => void;
  onDirectAction?: (action: QuickActionType) => void;
}

interface SidebarNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface SidebarSection {
  title: string;
  items: SidebarNavItem[];
}

const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    title: "每日记录",
    items: [
      { label: "首页概览", href: "/", icon: LayoutGrid },
      { label: "饮食明细", href: "/log", icon: Apple },
      { label: "4+1 健身打卡", href: "/workout", icon: Dumbbell },
      { label: "自定义食谱", href: "/recipes", icon: UtensilsCrossed },
    ],
  },
  {
    title: "数据趋势",
    items: [{ label: "体重与热量趋势", href: "/trends", icon: TrendingUp }],
  },
  {
    title: "系统",
    items: [{ label: "设置与模型 Key", href: "/settings", icon: Settings }],
  },
];

export function DesktopSidebar({
  onOpenQuickActions: _onOpenQuickActions,
  onDirectAction: _onDirectAction,
}: DesktopSidebarProps) {
  void _onOpenQuickActions;
  void _onDirectAction;
  const pathname = usePathname() ?? "/";
  const setCommandPaletteOpen = useLoggerStore((s) => s.setCommandPaletteOpen);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  const isItemActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (!isDesktop) {
    return (
      <aside
        data-testid="desktop-sidebar"
        aria-hidden="true"
        className="hidden lg:flex lg:flex-col lg:w-[232px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh bg-[var(--surface-sidebar)] border-r border-border"
      />
    );
  }

  return (
    <aside
      data-testid="desktop-sidebar"
      aria-label="Primary"
      style={{ viewTransitionName: "desktop-sidebar" }}
      className="hidden lg:flex lg:flex-col lg:w-[232px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh bg-[var(--surface-sidebar)] border-r border-border justify-between"
    >
      <div className="flex flex-col min-h-0">
        {/* Brand header aligned to 56px top bar */}
        <div className="h-14 border-b border-border px-4 flex items-center shrink-0">
          <Link
            href="/"
            onClick={() => triggerHaptic(6)}
            className="flex items-center gap-2.5 min-w-0 rounded-lg py-1 pr-2 hover:opacity-90 transition-opacity"
          >
            <span className="w-7 h-7 rounded-lg bg-[var(--macro-calories)] text-primary-foreground flex items-center justify-center text-xs font-bold tracking-tight shrink-0">
              oC
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight text-foreground leading-none">
                openCalory
              </div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mt-0.5 truncate">
                Nutrition Log
              </div>
            </div>
          </Link>
        </div>

        {/* Grouped Navigation matching openLyft Obsidian Precision */}
        <nav aria-label="Sidebar" className="p-3 space-y-5 overflow-y-auto">
          {SIDEBAR_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/75">
                {section.title}
              </div>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => triggerHaptic(6)}
                      aria-current={active ? "page" : undefined}
                      className={`tactile-press flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition-colors ${
                        active
                          ? "bg-surface-elevated text-foreground font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-surface-elevated/60 font-medium"
                      }`}
                    >
                      <Icon
                        aria-hidden="true"
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[var(--macro-calories)] stroke-[2]" : "stroke-[1.75]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Quiet Footer */}
      <div className="border-t border-border px-3 py-2.5 flex items-center justify-between gap-2">
        <LocaleSwitcher compact />
        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            setCommandPaletteOpen(true);
          }}
          className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-surface-elevated transition-colors"
        >
          <span>⌘K</span>
        </button>
      </div>
    </aside>
  );
}
