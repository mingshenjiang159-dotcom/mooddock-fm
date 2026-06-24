"use client";

import { RefreshCw } from "lucide-react";
import { useStationStore } from "@/store/useStationStore";
import { moodLabels, sceneLabels, tempoLabels, weatherLabels } from "@/lib/station/labels";
import type { Mood, Scene, Weather } from "@/lib/station/types";

const weatherOptions: Weather[] = ["sunny", "cloudy", "rainy", "snowy", "windy", "foggy", "unknown"];
const moodOptions: Mood[] = ["calm", "sad", "happy", "focused", "tired", "romantic", "anxious", "energetic"];
const sceneOptions: Scene[] = ["work", "study", "relax", "sleep", "commute", "celebration"];

export function ContextPanel() {
  const draft = useStationStore((state) => state.contextDraft);
  const station = useStationStore((state) => state.station);
  const setDraft = useStationStore((state) => state.setContextDraft);
  const regenerateStation = useStationStore((state) => state.regenerateStation);

  return (
    <section className="rounded-lg border border-white/10 bg-dock-panel/75 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xs font-black tracking-normal text-white">信号输入</h2>
          <p className="mt-1 text-[10px] font-bold tracking-normal text-slate-500">
            已同步当前电台状态
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-md border border-dock-amber/30 bg-dock-amber/10 px-3 py-2 text-[10px] font-black uppercase tracking-normal text-dock-amber hover:bg-dock-amber hover:text-black"
          onClick={regenerateStation}
          type="button"
        >
          <RefreshCw size={13} />
          调频
        </button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="col-span-2">
          <span className="mb-1 block text-[10px] font-bold text-slate-500">城市</span>
          <input
            className="w-full rounded-md border-white/10 bg-black/35 text-sm text-white placeholder:text-slate-600 focus:border-dock-cyan focus:ring-dock-cyan"
            onChange={(event) => setDraft({ location: event.target.value })}
            value={draft.location}
          />
        </label>
        <label>
          <span className="mb-1 block text-[10px] font-bold text-slate-500">天气</span>
          <select
            className="w-full rounded-md border-white/10 bg-black/35 text-sm text-white focus:border-dock-cyan focus:ring-dock-cyan"
            onChange={(event) => setDraft({ weather: event.target.value as Weather })}
            value={draft.weather}
          >
            {weatherOptions.map((weather) => (
              <option key={weather} value={weather}>
                {weatherLabels[weather]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-[10px] font-bold text-slate-500">心情</span>
          <select
            className="w-full rounded-md border-white/10 bg-black/35 text-sm text-white focus:border-dock-cyan focus:ring-dock-cyan"
            onChange={(event) => setDraft({ mood: event.target.value as Mood })}
            value={draft.mood}
          >
            {moodOptions.map((mood) => (
              <option key={mood} value={mood}>
                {moodLabels[mood]}
              </option>
            ))}
          </select>
        </label>
        <label className="col-span-2">
          <span className="mb-1 block text-[10px] font-bold text-slate-500">场景</span>
          <select
            className="w-full rounded-md border-white/10 bg-black/35 text-sm text-white focus:border-dock-cyan focus:ring-dock-cyan"
            onChange={(event) => setDraft({ scene: event.target.value as Scene })}
            value={draft.scene}
          >
            {sceneOptions.map((scene) => (
              <option key={scene} value={scene}>
                {sceneLabels[scene]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px] uppercase tracking-normal">
        <div className="rounded border border-white/10 bg-black/25 p-2">
          <div className="text-slate-500">能量</div>
          <div className="mt-1 font-black text-dock-amber">{Math.round(station.energy * 100)}</div>
        </div>
        <div className="rounded border border-white/10 bg-black/25 p-2">
          <div className="text-slate-500">节奏</div>
          <div className="mt-1 font-black text-dock-cyan">{tempoLabels[station.tempo]}</div>
        </div>
        <div className="rounded border border-white/10 bg-black/25 p-2">
          <div className="text-slate-500">场景</div>
          <div className="mt-1 truncate font-black text-dock-green">{sceneLabels[station.scene]}</div>
        </div>
      </div>
    </section>
  );
}
