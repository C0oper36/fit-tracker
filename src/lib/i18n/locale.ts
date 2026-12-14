"use client";

import * as React from "react";

export type AppLocale = "zh" | "en";

const STORAGE_KEY = "opencalory_locale_v1";
const listeners = new Set<() => void>();

function readLocale(): AppLocale {
  if (typeof window === "undefined" || !window.localStorage) return "zh";
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

export function getAppLocale(): AppLocale {
  return readLocale();
}

export function setAppLocale(next: AppLocale): void {
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
  }
  for (const l of listeners) l();
}

export function useLocale() {
  const subscribe = React.useCallback((listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === STORAGE_KEY) listener();
    };
    if (typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    return () => {
      listeners.delete(listener);
      if (typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  }, []);

  const locale = React.useSyncExternalStore(
    subscribe,
    getAppLocale,
    () => "zh" as AppLocale
  );

  const t = React.useCallback(
    (zh: string, en: string) => (locale === "zh" ? zh : en),
    [locale]
  );

  return {
    locale,
    isZh: locale === "zh",
    setLocale: setAppLocale,
    t,
  };
}
