"use client";

import { Music2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { moodLabels, weatherLabels } from "@/lib/station/labels";
import { useStationStore } from "@/store/useStationStore";

function WaveBars() {
  return (
    <div aria-hidden className="flex h-full min-h-20 w-10 shrink-0 items-center justify-center gap-1">
      {[18, 34, 56, 42, 68, 30, 48].map((height, index) => (
        <span
          className="w-1 rounded-full bg-dock-cyan/35 shadow-[0_0_12px_rgba(97,244,255,0.22)]"
          key={`${height}-${index}`}
          style={{ height }}
        />
      ))}
    </div>
  );
}

export function LyricPanel() {
  const currentTrack = useStationStore((state) => state.currentTrack);
  const station = useStationStore((state) => state.station);
  const isPlaying = useStationStore((state) => state.isPlaying);
  const [activeLine, setActiveLine] = useState(1);

  const lines = useMemo(() => {
    if (station.atmosphereLines && station.atmosphereLines.length > 0) {
      return station.atmosphereLines;
    }

    if (currentTrack.atmosphereLines.length > 0) return currentTrack.atmosphereLines;

    return [
      `${weatherLabels[station.weather]}还在背景里`,
      `现在的心情是${moodLabels[station.currentMood]}`,
      "让电台把节奏调到合适的位置",
      "天气不会变，但心情会变"
    ];
  }, [currentTrack.atmosphereLines, station.atmosphereLines, station.currentMood, station.weather]);

  useEffect(() => {
    setActiveLine(Math.min(1, lines.length - 1));
  }, [currentTrack.id, lines.length]);

  useEffect(() => {
    if (!isPlaying || lines.length <= 1) return;

    const id = window.setInterval(() => {
      setActiveLine((line) => (line + 1) % lines.length);
    }, 2800);

    return () => window.clearInterval(id);
  }, [isPlaying, lines.length]);

  return (
    <section className="flex min-h-0 flex-col rounded-lg border border-dock-cyan/20 bg-black/25 p-4">
      <div className="mb-3 flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-black text-dock-cyan">
          <Music2 size={15} />
          歌词 / 氛围文字
        </div>
        <span className="text-[10px] font-bold text-slate-500">电台氛围文字</span>
      </div>
      <div className="flex min-h-0 flex-1 items-stretch gap-4">
        <WaveBars />
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          {lines.map((line, index) => {
            const distance = Math.abs(index - activeLine);
            const isActive = index === activeLine;

            return (
              <p
                className={`rounded-md px-3 py-1.5 text-center text-sm leading-5 transition ${
                  isActive
                    ? "border border-dock-cyan/35 bg-dock-cyan/10 font-black text-white shadow-glow"
                    : distance === 1
                      ? "text-slate-300"
                      : "text-slate-500"
                }`}
                key={`${currentTrack.id}-${line}`}
              >
                {line}
              </p>
            );
          })}
        </div>
        <WaveBars />
      </div>
    </section>
  );
}
