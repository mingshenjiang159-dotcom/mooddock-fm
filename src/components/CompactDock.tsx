"use client";

import { Maximize2, Pause, Play, Radio, SkipBack, SkipForward } from "lucide-react";
import { ChatInput } from "@/components/ChatInput";
import { ClientClock } from "@/components/ClientClock";
import { MoodTransition } from "@/components/MoodTransition";
import { moodLabels, timeOfDayLabels, weatherLabels } from "@/lib/station/labels";
import { useStationStore } from "@/store/useStationStore";

export function CompactDock() {
  const station = useStationStore((state) => state.station);
  const currentTrack = useStationStore((state) => state.currentTrack);
  const djMessage = useStationStore((state) => state.djMessage);
  const isPlaying = useStationStore((state) => state.isPlaying);
  const togglePlayback = useStationStore((state) => state.togglePlayback);
  const previousTrack = useStationStore((state) => state.previousTrack);
  const nextTrack = useStationStore((state) => state.nextTrack);
  const expandDock = useStationStore((state) => state.expandDock);

  return (
    <div className="flex h-[min(500px,calc(100vh-2rem))] w-full max-w-[370px] flex-col rounded-[18px] border border-dock-cyan/25 bg-dock-bg/[0.94] p-4 shadow-2xl shadow-black/45 backdrop-blur">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-md border border-dock-cyan/35 bg-dock-cyan/10 text-dock-cyan">
            <Radio size={18} />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase leading-none text-white">MoodDock FM</h1>
            <p className="mt-1 text-[10px] font-bold text-slate-500">本地演示中</p>
          </div>
        </div>
        <button
          className="inline-flex items-center gap-1.5 rounded-md border border-dock-amber/35 bg-dock-amber/10 px-2.5 py-2 text-[10px] font-black text-dock-amber hover:bg-dock-amber hover:text-black"
          onClick={expandDock}
          type="button"
        >
          <Maximize2 size={13} />
          展开
        </button>
      </header>

      <section className="mt-4 rounded-lg border border-dock-cyan/20 bg-gradient-to-b from-dock-panel to-black/50 p-4 shadow-glow">
        <div className="flex items-start justify-between gap-3">
          <div>
            <ClientClock variant="compact" />
            <p className="mt-1 text-[10px] font-bold text-slate-500">
              {timeOfDayLabels[station.timeOfDay]} · {station.location} · {weatherLabels[station.weather]}
            </p>
          </div>
          <span className="rounded border border-dock-green/30 bg-dock-green/10 px-2 py-1 text-[10px] font-black text-dock-green">
            {moodLabels[station.currentMood]}
          </span>
        </div>
        <h2 className="mt-3 truncate text-xl font-black text-white">{station.stationName}</h2>
        <p className="mt-1 truncate text-xs font-bold text-slate-400">{station.vibe}</p>
      </section>

      <section className="mt-3 rounded-lg border border-white/10 bg-dock-panel/80 p-3">
        <p className="text-[10px] font-bold text-slate-500">当前播放</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-white">{currentTrack.title}</p>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">{currentTrack.artist}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              aria-label="上一首"
              className="grid h-8 w-8 place-items-center rounded-md border border-white/10 bg-white/5 text-slate-300"
              onClick={previousTrack}
              type="button"
            >
              <SkipBack size={15} />
            </button>
            <button
              aria-label={isPlaying ? "暂停" : "播放"}
              className="grid h-10 w-10 place-items-center rounded-md bg-dock-cyan text-black shadow-glow"
              onClick={togglePlayback}
              type="button"
            >
              {isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
            </button>
            <button
              aria-label="下一首"
              className="grid h-8 w-8 place-items-center rounded-md border border-white/10 bg-white/5 text-slate-300"
              onClick={nextTrack}
              type="button"
            >
              <SkipForward size={15} />
            </button>
          </div>
        </div>
      </section>

      <MoodTransition variant="compact" />

      <section className="mt-3 min-h-0 flex-1 rounded-lg border border-dock-green/25 bg-dock-green/10 p-3">
        <p className="mb-1 text-[10px] font-black text-dock-green">AI 主播</p>
        <p className="line-clamp-3 text-xs leading-5 text-slate-100">{djMessage}</p>
      </section>

      <div className="mt-3">
        <ChatInput variant="compact" />
      </div>
    </div>
  );
}
