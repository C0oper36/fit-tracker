"use client";

import React, { useEffect } from "react";
import { useLocale, type AppLocale } from "./locale";

// Comprehensive English <-> Simplified Chinese UI dictionary
const EN_TO_ZH: Record<string, string> = {
  // Navigation & Shell
  "Dashboard": "首页概览",
  "Food Log": "饮食明细",
  "Recipes": "自定义食谱",
  "Trends": "数据趋势",
  "Settings": "设置",
  "Workout": "训练打卡",
  "Back": "返回",
  "Today": "今天",
  "Yesterday": "昨天",
  "Search for a food": "搜索食物或菜品",
  "Barcode": "扫码",
  "AI Scan": "AI 拍照",
  "Quick Actions": "快捷记录",
  "Quick Add Macros": "快速记热量",
  "Barcode Scan": "扫码查营养",
  "Quick Search": "搜索食物库",
  "Log Weigh-In": "记录体重",
  "Log weigh-in": "记录体重",
  "Weight": "体重",
  "EMA trend": "平滑趋势",
  "Latest scale": "最近称重",
  "Nutrition": "营养",
  "Analytics": "分析",
  "System": "系统",
  "Nutrition Log": "营养记录",

  // Dashboard & Macros
  "Daily Nutrition": "今日营养摄入",
  "Nutrition & Targets": "7 天营养与目标",
  "Consumed": "已摄入",
  "Remaining": "剩余",
  "Surplus": "超出",
  "Target": "目标",
  "Protein": "蛋白质",
  "Carbs": "碳水",
  "Fat": "脂肪",
  "Fiber": "膳食纤维",
  "7-Day": "7天",
  "7-Day Pace": "7 天趋势",
  "Logging Consistency": "打卡连续性",
  "30-Day Consistency": "近 30 天打卡",
  "Micronutrients": "微量营养素",
  "Micronutrient Targets": "微量营养素达标情况",
  "Vitamins & Minerals": "维生素与矿物质",
  "Extended Nutrients": "其他关注指标",
  "Daily Diary": "今日饮食明细",
  "List": "列表",
  "By Meal": "按餐次",
  "Nothing logged yet": "今天还没有记录饮食",
  "Personalize your daily targets": "个性化设置你的每日热量目标",
  "Set My Targets": "去设置目标",
  "Dismiss": "忽略",
  "Open Trends": "查看趋势",

  // Micronutrients
  "Sodium": "钠",
  "Potassium": "钾",
  "Calcium": "钙",
  "Iron": "铁",
  "Magnesium": "镁",
  "Zinc": "锌",
  "Vitamin A": "维生素 A",
  "Vitamin C": "维生素 C",
  "Vitamin D": "维生素 D",
  "Vitamin B6": "维生素 B6",
  "Vitamin B12": "维生素 B12",
  "Folate": "叶酸",
  "Sugar": "糖",
  "Added Sugar": "添加糖",
  "Sat. Fat": "饱和脂肪",
  "Cholesterol": "胆固醇",
  "Caffeine": "咖啡因",
  "Alcohol": "酒精",

  // Food Log & Meals
  "Breakfast": "早餐",
  "Lunch": "午餐",
  "Dinner": "晚餐",
  "Snacks": "加餐",
  "Snack": "加餐",
  "Uncategorized": "未分类",
  "Add Food": "添加食物",
  "Quick Add": "快速记账",
  "Edit Entry": "编辑记录",
  "Save Changes": "保存修改",
  "Delete": "删除",
  "Cancel": "取消",
  "Confirm": "确认",
  "Save": "保存",
  "Close": "关闭",
  "Clear": "清空",
  "Search": "搜索",
  "Serving Size": "份量",
  "Amount": "数量",
  "Calories": "热量",
  "Notes": "备注",
  "No food items found": "未找到相关食物",
  "Log Food": "记入今日饮食",

  // Trends & Weight
  "Trends & Analytics": "体重与热量趋势",
  "Body Weight": "体重变化",
  "Adaptive TDEE": "动态代谢估算 (TDEE)",
  "Calorie Intake": "每日热量摄入",
  "Macro Distribution": "三大营养素占比",
  "Rolling 7-Day Average": "近 7 天日均",
  "Weigh-Ins": "体重记录",
  "Save Weigh-In": "保存体重",
  "Date": "日期",
  "Note (optional)": "备注（选填）",
  "No weigh-ins logged yet": "还没有体重记录",

  // Recipes
  "Custom Recipes": "自定义食谱",
  "Create Recipe": "新建食谱",
  "New Recipe": "新建食谱",
  "Recipe Name": "食谱名称",
  "Ingredients": "食材配料",
  "Add Ingredient": "添加食材",
  "Save Recipe": "保存食谱",
  "No custom recipes yet": "还没有自定义食谱",

  // Settings & Goals
  "Settings & Preferences": "设置与偏好",
  "Targets": "热量目标",
  "Targets & Calculator": "目标与代谢计算器",
  "Macro & Calorie Targets": "热量与宏量营养素目标",
  "Daily Calorie Target": "每日热量目标",
  "Training Day Cycling": "训练日 / 休息日热量循环",
  "Training Day": "训练日",
  "Rest Day": "休息日",
  "Sex": "性别",
  "Male": "男",
  "Female": "女",
  "Age": "年龄",
  "Height": "身高",
  "Current Weight": "当前体重",
  "Activity Level": "日常活动量",
  "Goal": "减脂/增肌目标",
  "Protein Target": "蛋白质目标",
  "Calculate & Save Targets": "计算并保存目标",
  "Save Targets": "保存目标",
  "Theme & Appearance": "主题与外观",
  "Dark, light, or match system": "深色、浅色或跟随系统",
  "Dark": "深色",
  "Light": "浅色",
  "System ": "跟随系统",
  "Local-Only Mode": "纯本地模式",
  "Keep logs strictly on this device": "所有记录仅保存在当前设备",
  "Locked by Server": "已锁定为纯本地模式",
  "Allow Online Food Search": "允许在线搜索食物库",
  "Food Database Catalog": "离线食物库管理",
  "Data Backup & Restore": "数据备份与恢复",
  "Export JSON": "导出 JSON 备份",
  "Export CSV": "导出 CSV 表格",
  "Import Backup": "导入恢复备份",
  "openSuite Link": "openSuite 联动",
  "Next": "下一步",
  "Skip": "跳过",
  "Finish": "完成",
  "Get Started": "开始使用",
};

const ZH_TO_EN: Record<string, string> = {
  "首页概览": "Dashboard",
  "首页": "Home",
  "饮食": "Log",
  "饮食明细": "Food Log",
  "训练": "Workout",
  "趋势": "Trends",
  "自定义食谱": "Recipes",
  "设置": "Settings",
  "设置与模型 Key": "Settings & AI Key",
  "设置与 AI 模型配置": "Settings & AI Models",
  "4+1 健身打卡": "4+1 Workout",
  "4+1 健身房跟练打卡": "4+1 Gym Workout Tracker",
  "今日减脂概览": "Daily Overview",
  "回到今天": "Today",
  "今日营养摄入": "Daily Nutrition",
  "7 天营养与目标": "Nutrition & Targets",
  "今日": "Today",
  "7天": "7-Day",
  "7 天趋势": "7-Day Pace",
  "已摄入": "Consumed",
  "剩余": "Remaining",
  "超出": "Surplus",
  "目标": "Target",
  "蛋白质": "Protein",
  "碳水": "Carbs",
  "脂肪": "Fat",
  "膳食纤维": "Fiber",
  "纤维": "Fiber",
  "搜索食物或菜品": "Search for a food",
  "扫码": "Barcode",
  "AI 拍照": "AI Scan",
  "AI 拍照识热量": "AI Meal Scan",
  "每日记录": "Daily Log",
  "数据趋势": "Analytics",
  "返回": "Back",
  "AI 模型与隐私": "AI & Privacy",
  "热量目标": "Targets",
  "数据备份": "Backup",
  "立即拍照": "Take Photo",
  "相册选图": "Upload Photo",
  "开始 AI 识别": "Analyze Meal",
  "拍照 / 传图": "Photo",
  "文字描述": "Describe Meal",
  "核对识别结果": "Review AI Meal",
  "补充这顿饭的细节": "What's in this meal?",
  "休息日 · 1650 kcal": "Rest Day · 1650 kcal",
  "训练日 · 1850 kcal": "Training Day · 1850 kcal",
};

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Record<string, string>>();

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "CODE",
  "PRE",
  "TEXTAREA",
  "INPUT",
  "SELECT",
  "OPTION",
]);

function translatePhrase(raw: string, locale: AppLocale): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const dict = locale === "zh" ? EN_TO_ZH : ZH_TO_EN;
  const direct = dict[trimmed];
  if (direct) {
    return raw.replace(trimmed, direct);
  }

  // Dynamic patterns
  if (locale === "zh") {
    const avgMatch = /^Avg target ([\d,]+)$/.exec(trimmed);
    if (avgMatch) return raw.replace(trimmed, `日均目标 ${avgMatch[1]}`);

    const ofMatch = /^of ([\d,]+)(g|kcal)?$/.exec(trimmed);
    if (ofMatch) return raw.replace(trimmed, `/ ${ofMatch[1]}${ofMatch[2] ?? ""}`);

    const itemsMatch = /^(\d+) items?$/.exec(trimmed);
    if (itemsMatch) return raw.replace(trimmed, `${itemsMatch[1]} 项`);

    const loggedDaysMatch = /^(\d+) logged days?$/.exec(trimmed);
    if (loggedDaysMatch) return raw.replace(trimmed, `已打卡 ${loggedDaysMatch[1]} 天`);
  } else {
    const zhRemaining = /^今日还剩 ([\d,]+) kcal$/.exec(trimmed);
    if (zhRemaining) return raw.replace(trimmed, `${zhRemaining[1]} kcal left`);

    if (trimmed === "已达今日热量上限") {
      return raw.replace(trimmed, "Target reached");
    }
  }

  return null;
}

function processTextNode(node: Text, locale: AppLocale): void {
  const parent = node.parentElement;
  if (!parent || SKIP_TAGS.has(parent.tagName)) return;
  if (parent.closest("[data-no-i18n='true']")) return;

  const currentVal = node.nodeValue ?? "";
  if (!originalTextMap.has(node)) {
    originalTextMap.set(node, currentVal);
  }

  const baseVal = originalTextMap.get(node) ?? currentVal;
  const translated = translatePhrase(baseVal, locale);
  const nextVal = translated ?? baseVal;

  if (node.nodeValue !== nextVal) {
    node.nodeValue = nextVal;
  }
}

function processElementAttrs(el: Element, locale: AppLocale): void {
  if (el.closest("[data-no-i18n='true']")) return;
  const attrs = ["placeholder", "aria-label", "title"];
  for (const attr of attrs) {
    const val = el.getAttribute(attr);
    if (!val) continue;
    let saved = originalAttrMap.get(el);
    if (!saved) {
      saved = {};
      originalAttrMap.set(el, saved);
    }
    if (saved[attr] === undefined) {
      saved[attr] = val;
    }
    const base = saved[attr];
    const translated = translatePhrase(base, locale);
    const nextVal = translated ?? base;
    if (val !== nextVal) {
      el.setAttribute(attr, nextVal);
    }
  }
}

function walkAndTranslate(root: Node, locale: AppLocale): void {
  if (root.nodeType === Node.TEXT_NODE) {
    processTextNode(root as Text, locale);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (SKIP_TAGS.has(el.tagName) || el.getAttribute("data-no-i18n") === "true") {
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
      processElementAttrs(el, locale);
    }
    return;
  }
  processElementAttrs(el, locale);
  for (let i = 0; i < el.childNodes.length; i++) {
    walkAndTranslate(el.childNodes[i], locale);
  }
}

export function AutoTranslateProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useLocale();

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";

    let rafId: number | null = null;
    const runFull = () => {
      walkAndTranslate(document.body, locale);
    };

    runFull();

    const observer = new MutationObserver(() => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        walkAndTranslate(document.body, locale);
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [locale]);

  return <>{children}</>;
}
