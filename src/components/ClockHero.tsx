"use client";

import { MapPin } from "lucide-react";
import { ClientClock } from "@/components/ClientClock";
import { MoodBadge } from "@/components/MoodBadge";
import { useStationStore } from "@/store/useStationStore";
import { moodLabels, timeOfDayLabels, weatherLabels } from "@/lib/station/labels";

export function ClockHero() {
  const station = useStationStore((state) => state.station);

  return (
    <section className="flex h-full min-h-0 flex-col justify-between overflow-hidden rounded-lg border border-dock-cyan/25 bg-gradient-to-b from-dock-panel to-black/55 p-4 shadow-glow">
      <div className="flex items-start justify-between gap-4">
        <ClientClock />
        <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-bold text-slate-300">
          <MapPin size={15} />
          {station.location} / {weatherLabels[station.weather]} / {timeOfDayLabels[station.timeOfDay]}
        </div>
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="min-w-0 truncate text-xs font-bold text-slate-400">实时情绪信号</p>
        <MoodBadge tone={station.currentMood === "happy" ? "amber" : "cyan"}>
          {moodLabels[station.currentMood]}
        </MoodBadge>
      </div>
    </section>
  );
}
