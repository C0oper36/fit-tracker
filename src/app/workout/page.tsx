"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { db } from "@/lib/db/opencalory-db";
import { getTodayIsoDate, useLoggerStore } from "@/stores/logger-store";
import { triggerHaptic } from "@/lib/motion";
import {
  CheckCircle2,
  Circle,
  Dumbbell,
  Flame,
  Clock,
  Utensils,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ExerciseItem {
  id: string;
  name: string;
  target: string;
  tip?: string;
}

interface WorkoutDayPlan {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  isTrainingDay: boolean;
  cardioPlan: string;
  exercises: ExerciseItem[];
}

const WORKOUT_PLANS: WorkoutDayPlan[] = [
  {
    id: "day1",
    shortLabel: "Day 1",
    title: "推类（胸 + 肩前中 + 三头）",
    subtitle: "前两个复合动作保持 6-10 RM 大重量保肌",
    isTrainingDay: true,
    cardioPlan: "跑步机爬坡走（坡度 10-12，速度 4.8-5.3）30–35 分钟",
    exercises: [
      { id: "d1-1", name: "平板杠铃 / 哑铃卧推", target: "4 × 6-8", tip: "组间休 90-120s，保住现有最大重量" },
      { id: "d1-2", name: "上斜哑铃 / 史密斯卧推", target: "4 × 8-10", tip: "控制离心下放 2 秒" },
      { id: "d1-3", name: "蝴蝶机夹胸 / 双杠臂屈伸", target: "3 × 12" },
      { id: "d1-4", name: "哑铃侧平举", target: "4 × 12-15", tip: "拉宽肩部视觉比例" },
      { id: "d1-5", name: "绳索下压（三头）", target: "3 × 12" },
    ],
  },
  {
    id: "day2",
    shortLabel: "Day 2",
    title: "拉类（背宽厚 + 后束 + 二头）",
    subtitle: "先练背宽再练背厚，最后面拉改善体态",
    isTrainingDay: true,
    cardioPlan: "爬坡快走 / 划船机 / 椭圆机 30–35 分钟（心率 130-145）",
    exercises: [
      { id: "d2-1", name: "引体向上 / 大重量宽握高位下拉", target: "4 × 8-10" },
      { id: "d2-2", name: "坐姿器械 / 杠铃划船", target: "4 × 8-10" },
      { id: "d2-3", name: "对握下拉 / 单臂哑铃划船", target: "3 × 10-12" },
      { id: "d2-4", name: "绳索面拉 / 蝴蝶机反向飞鸟", target: "4 × 15", tip: "改善久坐圆肩" },
      { id: "d2-5", name: "杠铃 / 哑铃弯举", target: "3 × 10-12" },
    ],
  },
  {
    id: "day3",
    shortLabel: "Day 3",
    title: "主动恢复日（科研专心日）",
    subtitle: "不进健身房，让肌肉和神经充分恢复",
    isTrainingDay: false,
    cardioPlan: "午晚饭后校园溜达，全天凑齐 10000 步",
    exercises: [
      { id: "d3-1", name: "全天步行 8000–10000 步", target: "日常 NEAT", tip: "饭后散步 15 分钟最稳血糖" },
      { id: "d3-2", name: "肩颈与髋部拉伸 10 分钟", target: "放松恢复" },
    ],
  },
  {
    id: "day4",
    shortLabel: "Day 4",
    title: "腿 + 核心（燃脂王牌日）",
    subtitle: "大肌群消耗极大，减脂期绝不能跳过",
    isTrainingDay: true,
    cardioPlan: "平地慢走 / 动感单车轻松踩 20–25 分钟",
    exercises: [
      { id: "d4-1", name: "杠铃深蹲 / 45度倒蹬腿举", target: "4 × 8-10" },
      { id: "d4-2", name: "罗马尼亚硬拉", target: "4 × 8-10", tip: "强化腘绳肌与臀部" },
      { id: "d4-3", name: "坐姿腿屈伸 / 保加利亚分腿蹲", target: "3 × 12" },
      { id: "d4-4", name: "俯卧 / 坐姿腿弯举", target: "3 × 12" },
      { id: "d4-5", name: "悬垂举腿 / 健腹轮", target: "4 × 12-15" },
    ],
  },
  {
    id: "day5",
    shortLabel: "Day 5",
    title: "肩背倒三角 + 上肢补弱",
    subtitle: "强化肩宽与上胸轮廓，视觉立刻显瘦",
    isTrainingDay: true,
    cardioPlan: "爬坡快走 / 操场慢跑 35–40 分钟",
    exercises: [
      { id: "d5-1", name: "坐姿哑铃 / 器械推肩", target: "4 × 8-10" },
      { id: "d5-2", name: "反手 / 对握高位下拉", target: "4 × 10" },
      { id: "d5-3", name: "上斜器械推胸", target: "3 × 10-12" },
      { id: "d5-4", name: "哑铃侧平举（最后一组递减）", target: "4 × 12-15" },
      { id: "d5-5", name: "绳索卷腹", target: "4 × 15" },
    ],
  },
  {
    id: "day6",
    shortLabel: "Day 6",
    title: "校园有氧 / 球类机动日",
    subtitle: "换换环境防枯燥，保持高消耗",
    isTrainingDay: true,
    cardioPlan: "羽毛球 / 篮球（不喝甜饮料）或操场慢跑 45–50 分钟",
    exercises: [
      { id: "d6-1", name: "球类运动或有氧跑 45–50 分钟", target: "心率 130-150" },
      { id: "d6-2", name: "运动后补水 + 拉伸 5 分钟", target: "防抽筋" },
    ],
  },
  {
    id: "day7",
    shortLabel: "Day 7",
    title: "彻底休息日",
    subtitle: "睡足 8 小时，备好下周蛋白粉/黑咖啡/即食鸡胸",
    isTrainingDay: false,
    cardioPlan: "轻松活动即可，每 10-14 天可安排 1 顿干净补碳餐",
    exercises: [
      { id: "d7-1", name: "0 点前入睡，睡足 7.5–8 小时", target: "降皮质醇" },
      { id: "d7-2", name: "晨起空腹称重 + 量腰围", target: "记录周均值" },
    ],
  },
];

interface WorkoutLogState {
  planId: string;
  doneIds: string[];
  weights: Record<string, string>;
  cardioDone: boolean;
  cardioMinutes: string;
}

const STORAGE_KEY = "opencalory_workout_logs_v1";

function loadWorkoutLog(dateIso: string): WorkoutLogState {
  if (typeof window === "undefined" || !window.localStorage) {
    return { planId: "day1", doneIds: [], weights: {}, cardioDone: false, cardioMinutes: "35" };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { planId: "day1", doneIds: [], weights: {}, cardioDone: false, cardioMinutes: "35" };
    const all = JSON.parse(raw) as Record<string, WorkoutLogState>;
    return (
      all[dateIso] ?? {
        planId: "day1",
        doneIds: [],
        weights: {},
        cardioDone: false,
        cardioMinutes: "35",
      }
    );
  } catch {
    return { planId: "day1", doneIds: [], weights: {}, cardioDone: false, cardioMinutes: "35" };
  }
}

function saveWorkoutLog(dateIso: string, state: WorkoutLogState): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, WorkoutLogState>) : {};
    all[dateIso] = state;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export default function WorkoutPage() {
  const activeDate = useLoggerStore((s) => s.activeDate) || getTodayIsoDate();
  const [log, setLog] = useState<WorkoutLogState>(() => loadWorkoutLog(activeDate));
  const [isSyncedTrainingDay, setIsSyncedTrainingDay] = useState(false);
  const [showDietCheatSheet, setShowDietCheatSheet] = useState(false);

  useEffect(() => {
    setLog(loadWorkoutLog(activeDate));
    db.trainingDays
      .where("date")
      .equals(activeDate)
      .first()
      .then((td) => setIsSyncedTrainingDay(Boolean(td && td.sessionCount > 0)))
      .catch(() => {});
  }, [activeDate]);

  const updateLog = (updater: (prev: WorkoutLogState) => WorkoutLogState) => {
    setLog((prev) => {
      const next = updater(prev);
      saveWorkoutLog(activeDate, next);
      return next;
    });
  };

  const currentPlan = WORKOUT_PLANS.find((p) => p.id === log.planId) ?? WORKOUT_PLANS[0];
  const completedCount = currentPlan.exercises.filter((e) => log.doneIds.includes(e.id)).length;

  const toggleExercise = (id: string) => {
    triggerHaptic(8);
    updateLog((prev) => ({
      ...prev,
      doneIds: prev.doneIds.includes(id)
        ? prev.doneIds.filter((x) => x !== id)
        : [...prev.doneIds, id],
    }));
  };

  const handleToggleTrainingSync = async () => {
    triggerHaptic(10);
    if (isSyncedTrainingDay) {
      await db.trainingDays.where("date").equals(activeDate).delete();
      setIsSyncedTrainingDay(false);
    } else {
      await db.trainingDays.put({
        id: `manual-${activeDate}`,
        date: activeDate,
        sessionCount: 1,
        durationSec: 3600,
        workingSets: completedCount * 3,
        volumeKg: 0,
        primaryMuscles: [currentPlan.shortLabel],
        sessionNames: [currentPlan.title],
        updatedAt: Date.now(),
      });
      setIsSyncedTrainingDay(true);
    }
  };

  return (
    <AppShell>
      <div className="space-y-5 pb-8">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              4+1 健身房跟练打卡
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              目标：2 个月 170 → 150 斤 · 错峰建议 16:30–18:00 练完吃晚饭
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleToggleTrainingSync()}
            className={`touch-target h-10 px-4 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-2 transition-colors ${
              isSyncedTrainingDay
                ? "bg-[var(--macro-calories)] text-primary-foreground border-[var(--macro-calories)]"
                : "bg-card text-foreground border-border hover:border-border-focus"
            }`}
          >
            <Dumbbell className="w-4 h-4" />
            <span>
              {isSyncedTrainingDay
                ? "已设为训练日（今日目标 1850 kcal）"
                : "标记今日为训练日（切换 1850 kcal）"}
            </span>
          </button>
        </header>

        {/* Day selector */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {WORKOUT_PLANS.map((plan) => {
            const active = plan.id === currentPlan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => {
                  triggerHaptic(6);
                  updateLog((prev) => ({ ...prev, planId: plan.id }));
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-foreground text-background border-foreground"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {plan.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Plan Overview Card */}
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--macro-calories)]/15 text-[var(--macro-calories)]">
                  {currentPlan.shortLabel}
                </span>
                <span className="text-xs text-muted-foreground">
                  进度 {completedCount} / {currentPlan.exercises.length}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-foreground mt-1.5">
                {currentPlan.title}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {currentPlan.subtitle}
              </p>
            </div>
          </div>

          {/* Exercise checklist */}
          <div className="space-y-2.5">
            {currentPlan.exercises.map((ex) => {
              const checked = log.doneIds.includes(ex.id);
              return (
                <div
                  key={ex.id}
                  className={`rounded-xl border p-3 transition-colors ${
                    checked
                      ? "bg-emerald-500/10 border-emerald-500/30"
                      : "bg-surface-sub border-border"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExercise(ex.id)}
                      className="mt-0.5 text-muted-foreground hover:text-foreground shrink-0"
                      aria-label={`标记 ${ex.name} 完成`}
                    >
                      {checked ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => toggleExercise(ex.id)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            checked
                              ? "line-through text-muted-foreground"
                              : "text-foreground"
                          }`}
                        >
                          {ex.name}
                        </span>
                        <span className="text-xs font-mono text-[var(--macro-protein)] shrink-0">
                          {ex.target}
                        </span>
                      </div>
                      {ex.tip && (
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {ex.tip}
                        </p>
                      )}
                    </div>
                  </div>
                  {currentPlan.isTrainingDay && (
                    <div className="mt-2 pl-8 flex items-center gap-2">
                      <span className="text-[11px] text-muted-foreground">
                        本次重量/备注：
                      </span>
                      <input
                        type="text"
                        value={log.weights[ex.id] ?? ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateLog((prev) => ({
                            ...prev,
                            weights: { ...prev.weights, [ex.id]: val },
                          }));
                        }}
                        placeholder="如 60kg×8"
                        className="h-7 w-32 rounded-md bg-background/70 border border-border px-2 text-xs text-foreground focus:outline-none focus:border-[var(--macro-calories)]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Post-workout cardio */}
          <div className="rounded-xl bg-surface-sub border border-border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Flame className="w-4 h-4 text-[var(--macro-calories)] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-foreground">
                  课后有氧安排
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {currentPlan.cardioPlan}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="number"
                value={log.cardioMinutes}
                onChange={(e) =>
                  updateLog((prev) => ({ ...prev, cardioMinutes: e.target.value }))
                }
                className="w-16 h-8 rounded-lg bg-background border border-border px-2 text-xs text-center text-foreground"
              />
              <span className="text-xs text-muted-foreground">分钟</span>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  updateLog((prev) => ({ ...prev, cardioDone: !prev.cardioDone }));
                }}
                className={`h-8 px-3 rounded-lg text-xs font-semibold border ${
                  log.cardioDone
                    ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                    : "bg-card border-border text-foreground"
                }`}
              >
                {log.cardioDone ? "有氧已完成" : "打卡有氧"}
              </button>
            </div>
          </div>
        </div>

        {/* Canteen & 16+8 Cheat Sheet */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDietCheatSheet((s) => !s)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-surface-sub/50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Utensils className="w-4 h-4 text-[var(--macro-protein)]" />
              <span className="text-sm font-semibold text-foreground">
                研二食堂 / 外卖点餐速查 &amp; 护胃早点公式
              </span>
            </div>
            {showDietCheatSheet ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
          {showDietCheatSheet && (
            <div className="px-4 pb-4 pt-1 space-y-2.5 text-xs text-muted-foreground border-t border-border/60">
              <p>
                <strong className="text-foreground">护胃护胆早点（08:30）：</strong>
                1 盒纯牛奶 (250ml) + 1 个水煮蛋（仅 ~180 kcal，保护胆囊排空再喝黑咖啡）。
              </p>
              <p>
                <strong className="text-foreground">食堂红榜：</strong>
                去皮鸡腿/白切鸡、卤牛肉、清蒸鱼、虾仁炒蛋 + 1–2 份绿叶菜（太油用汤涮一下）+ 180g 二两米饭。
              </p>
              <p>
                <strong className="text-foreground">工位蛋白补给（16:00–18:15）：</strong>
                练前 40 分钟 1 根香蕉 + 黑咖啡；练后 1–1.5 勺乳清蛋白粉。
              </p>
              <p>
                <strong className="text-foreground">夜宵铁律：</strong>
                19:30 后不吃任何热量食物，23:30–24:00 前入睡（睡足 8 小时稳住皮质醇）。
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
