"use client";

import { BotMessageSquare } from "lucide-react";
import { moodLabels } from "@/lib/station/labels";
import { useStationStore } from "@/store/useStationStore";

export function DjMessage() {
  const djMessage = useStationStore((state) => state.djMessage);
  const station = useStationStore((state) => state.station);

  return (
    <section className="h-full overflow-hidden rounded-lg border border-dock-green/25 bg-dock-green/10 p-4 shadow-amber">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-normal text-dock-green">
          <BotMessageSquare size={16} />
          AI 主播
        </div>
        <span className="text-[10px] font-bold text-slate-500">{moodLabels[station.currentMood]}信号</span>
      </div>
      <p className="line-clamp-3 break-words text-sm leading-6 text-slate-100">{djMessage}</p>
    </section>
  );
}
