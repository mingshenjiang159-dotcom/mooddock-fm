"use client";

import { ArrowRight, Gauge, MapPin, Sparkles } from "lucide-react";
import { MoodBadge } from "@/components/MoodBadge";
import { useStationStore } from "@/store/useStationStore";
import { formatContextLabel, moodLabels, sceneLabels } from "@/lib/station/labels";

interface MoodTransitionProps {
  variant?: "compact" | "console" | "expanded";
}

export function MoodTransition({ variant = "expanded" }: MoodTransitionProps) {
  const station = useStationStore((state) => state.station);
  const reason = station.transitionReason;
  const previousEnergy = reason?.previousEnergy ?? station.energy;
  const nextEnergy = reason?.nextEnergy ?? station.energy;
  const energyDelta = Math.round((nextEnergy - previousEnergy) * 100);
  const preservedContext = reason?.preservedContext ?? [
    station.weather,
    station.location,
    station.timeOfDay
  ];
  const deltaLabel = `${energyDelta >= 0 ? "+" : ""}${energyDelta}`;

  if (variant === "compact") {
    return (
      <section className="rounded-lg border border-dock-pink/25 bg-dock-pink/10 px-3 py-2.5">
        <p className="truncate text-[11px] font-black text-dock-pink">
          情绪转向：{moodLabels[station.baseMood]} → {moodLabels[station.currentMood]} · 能量 {deltaLabel}
        </p>
        <p className="mt-1 truncate text-[10px] font-bold text-slate-400">
          保留：{formatContextLabel(preservedContext)}
        </p>
      </section>
    );
  }

  if (variant === "console") {
    return (
      <section className="h-full overflow-hidden rounded-lg border border-dock-pink/30 bg-dock-pink/10 p-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-black text-dock-pink">
            <Sparkles size={15} />
            情绪转向
          </div>
          <MoodBadge tone={station.baseMood === station.currentMood ? "muted" : "pink"}>
            {station.baseMood === station.currentMood ? "待转向" : "已转向"}
          </MoodBadge>
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-md border border-white/10 bg-black/20 px-3 py-2">
          <div>
            <p className="text-[10px] font-bold text-slate-500">初始</p>
            <p className="mt-1 text-sm font-black text-slate-300">{moodLabels[station.baseMood]}</p>
          </div>
          <ArrowRight className="text-dock-pink" size={16} />
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-500">当前</p>
            <p className="mt-1 text-sm font-black text-white">{moodLabels[station.currentMood]}</p>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div className="rounded-md border border-white/10 bg-black/20 px-3 py-2">
            <p className="text-[10px] font-bold text-slate-500">能量</p>
            <p className="text-base font-black text-dock-amber">{deltaLabel}</p>
          </div>
          <div className="rounded-md border border-white/10 bg-black/20 px-3 py-2">
            <p className="text-[10px] font-bold text-slate-500">约束</p>
            <p className="truncate text-sm font-black text-dock-cyan">
              {reason?.constraint ? "不要太吵" : "保持自然"}
            </p>
          </div>
        </div>
        <p className="mt-2 truncate text-xs font-bold text-slate-400">
          保留：{formatContextLabel(preservedContext)}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-dock-pink/30 bg-dock-pink/10 p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-normal text-dock-pink">
          <Sparkles size={15} />
          情绪转向
        </div>
        <MoodBadge tone={station.baseMood === station.currentMood ? "muted" : "pink"}>
          {station.baseMood === station.currentMood ? "待转向" : "已转向"}
        </MoodBadge>
      </div>

      <div className="flex items-center justify-between rounded-md border border-white/10 bg-black/25 p-3">
        <div>
          <div className="text-[10px] font-bold text-slate-500">初始心情</div>
          <div className="mt-1 text-sm font-black text-slate-300">{moodLabels[station.baseMood]}</div>
        </div>
        <ArrowRight className="text-dock-pink" size={17} />
        <div className="text-right">
          <div className="text-[10px] font-bold text-slate-500">当前心情</div>
          <div className="mt-1 text-sm font-black text-white">{moodLabels[station.currentMood]}</div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-[1fr_auto] gap-3">
        <div className="rounded-md border border-white/10 bg-black/20 p-3">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-slate-500">
            <Gauge size={13} />
            能量变化
          </div>
          <div className="mt-2 text-lg font-black text-dock-amber">
            {Math.round(previousEnergy * 100)}
            <span className="mx-1 text-slate-500">→</span>
            {Math.round(nextEnergy * 100)}
          </div>
        </div>
        <div className="rounded-md border border-white/10 bg-black/20 p-3 text-right">
          <div className="text-[10px] font-bold text-slate-500">变化</div>
          <div className={`mt-2 text-lg font-black ${energyDelta >= 0 ? "text-dock-green" : "text-dock-pink"}`}>
            {energyDelta >= 0 ? "+" : ""}
            {energyDelta}
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-md border border-white/10 bg-black/20 p-3">
        <div className="text-[10px] font-bold text-slate-500">转向原因</div>
        <p className="mt-1 text-xs leading-5 text-slate-200">
          {reason?.summary ?? "还没有新的反馈。告诉 MoodDock 你现在的变化。"}
        </p>
      </div>

      <div className="mt-3 rounded-md border border-white/10 bg-black/20 p-3">
        <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase text-slate-500">
          <MapPin size={13} />
          保留上下文
        </div>
        <div className="flex flex-wrap gap-1.5">
          {preservedContext.map((item) => (
            <MoodBadge key={item} tone="cyan">
              {item in sceneLabels ? sceneLabels[item as keyof typeof sceneLabels] : formatContextLabel([item])}
            </MoodBadge>
          ))}
        </div>
      </div>
    </section>
  );
}
