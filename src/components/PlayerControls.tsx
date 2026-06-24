"use client";

import { Pause, Play, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { useEffect } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { useStationStore } from "@/store/useStationStore";

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function PlayerControls() {
  const currentTrack = useStationStore((state) => state.currentTrack);
  const isPlaying = useStationStore((state) => state.isPlaying);
  const progress = useStationStore((state) => state.progress);
  const volume = useStationStore((state) => state.volume);
  const togglePlayback = useStationStore((state) => state.togglePlayback);
  const nextTrack = useStationStore((state) => state.nextTrack);
  const previousTrack = useStationStore((state) => state.previousTrack);
  const setProgress = useStationStore((state) => state.setProgress);
  const setVolume = useStationStore((state) => state.setVolume);
  const trackDuration = currentTrack.duration ?? 0;
  const elapsedSeconds = Math.round((trackDuration * progress) / 100);
  const updateVolume = (value: string) => setVolume(Number(value));
  const updateVolumeFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setVolume(Math.round(Math.min(1, Math.max(0, ratio)) * 100));
  };
  const handleVolumeKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      setVolume(volume - 5);
    }
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      setVolume(volume + 5);
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      useStationStore.setState((state) => ({
        progress: state.progress >= 100 ? 0 : state.progress + 1.2
      }));
    }, 900);

    return () => window.clearInterval(id);
  }, [isPlaying]);

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-white/10 bg-dock-panel/85 p-3">
      <div className="flex min-h-0 shrink-0 items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-[10px] font-black text-slate-500">当前播放</p>
          <p className="truncate text-base font-black leading-none text-white">{currentTrack.title}</p>
          <p className="mt-1 truncate text-xs text-slate-400">{currentTrack.artist}</p>
        </div>
        <div className="flex w-[132px] shrink-0 items-center justify-end gap-2">
          <button
            aria-label="上一首"
            className="grid h-8 w-8 place-items-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:border-dock-cyan/40 hover:text-dock-cyan"
            onClick={previousTrack}
            type="button"
          >
            <SkipBack size={16} />
          </button>
          <button
            aria-label={isPlaying ? "暂停" : "播放"}
            className="grid h-10 w-10 place-items-center rounded-md bg-dock-cyan text-black shadow-glow hover:bg-white"
            onClick={togglePlayback}
            type="button"
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>
          <button
            aria-label="下一首"
            className="grid h-8 w-8 place-items-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:border-dock-cyan/40 hover:text-dock-cyan"
            onClick={nextTrack}
            type="button"
          >
            <SkipForward size={16} />
          </button>
        </div>
      </div>

      <div className="mt-2 min-h-0 flex-1">
        <label className="block">
          <span className="sr-only">播放进度</span>
          <input
            className="h-4 w-full cursor-pointer accent-dock-cyan"
            max={100}
            min={0}
            onChange={(event) => setProgress(Number(event.currentTarget.value))}
            onInput={(event) => setProgress(Number(event.currentTarget.value))}
            type="range"
            value={progress}
          />
        </label>
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
          <span>{formatDuration(elapsedSeconds)}</span>
          <span>{formatDuration(trackDuration)}</span>
        </div>

        <div className="mt-1.5 flex items-center gap-3 text-slate-400">
          <Volume2 className="shrink-0" size={15} />
          <div
            aria-label="音量"
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={volume}
            className="relative h-6 min-w-0 flex-1 cursor-pointer touch-none"
            onKeyDown={handleVolumeKeyDown}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              updateVolumeFromPointer(event);
            }}
            onPointerMove={(event) => {
              if (event.buttons === 1) updateVolumeFromPointer(event);
            }}
            role="slider"
            tabIndex={0}
          >
            <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/15" />
            <div
              className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-dock-amber"
              style={{ width: `${volume}%` }}
            />
            <div
              className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-black/30 bg-white shadow-[0_0_18px_rgba(255,209,102,0.42)]"
              style={{ left: `calc(${volume}% - 8px)` }}
            />
            <input
              aria-hidden="true"
              className="sr-only"
              max={100}
              min={0}
              onChange={(event) => updateVolume(event.currentTarget.value)}
              onInput={(event) => updateVolume(event.currentTarget.value)}
              tabIndex={-1}
              type="range"
              value={volume}
            />
          </div>
          <span className="w-8 shrink-0 text-right text-[10px] font-bold">{volume}</span>
        </div>
      </div>
    </section>
  );
}
