"use client";

import { Activity } from "lucide-react";
import { useStationStore } from "@/store/useStationStore";

function formatDuration(totalSeconds?: number) {
  const safeSeconds = totalSeconds ?? 0;
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = Math.floor(safeSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function QueueList() {
  const queue = useStationStore((state) => state.queue);
  const currentTrack = useStationStore((state) => state.currentTrack);

  return (
    <section className="flex h-full min-h-0 flex-col rounded-lg border border-white/10 bg-dock-panel/75 p-3">
      <div className="mb-2 flex shrink-0 items-center justify-between">
        <h2 className="text-xs font-black tracking-normal text-white">播放队列</h2>
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-normal text-slate-500">
          <Activity size={13} />
          队列
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
        {queue.map((track, index) => {
          const isCurrent = track.id === currentTrack.id;
          return (
            <article
              className={`grid grid-cols-[32px_minmax(0,1fr)_50px] items-center gap-3 rounded-md border px-3 py-1.5 ${
                isCurrent
                  ? "border-dock-cyan/40 bg-dock-cyan/10"
                  : "border-white/10 bg-black/20"
              }`}
              key={track.id}
            >
              <span className={`text-sm font-black ${isCurrent ? "text-dock-cyan" : "text-slate-500"}`}>
                {(index + 1).toString().padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className={`truncate text-sm font-bold ${isCurrent ? "text-dock-cyan" : "text-white"}`}>
                  {track.title}
                </p>
              </div>
              <span className="text-right text-xs font-bold text-slate-400">
                {formatDuration(track.duration)}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
