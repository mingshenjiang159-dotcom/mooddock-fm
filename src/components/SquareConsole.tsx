"use client";

import { Radio } from "lucide-react";
import { ChatInput } from "@/components/ChatInput";
import { ClockHero } from "@/components/ClockHero";
import { DjMessage } from "@/components/DjMessage";
import { LyricPanel } from "@/components/LyricPanel";
import { MoodTransition } from "@/components/MoodTransition";
import { PlayerControls } from "@/components/PlayerControls";
import { QueueList } from "@/components/QueueList";
import { useStationStore } from "@/store/useStationStore";

export function SquareConsole() {
  const aiMode = useStationStore((state) => state.aiMode);
  const isTuning = useStationStore((state) => state.isTuning);
  const statusLabel = isTuning
    ? "正在调频"
    : aiMode === "deepseek"
      ? "AI 调频已连接"
      : "本地演示中";

  return (
    <main className="min-h-screen px-6 py-6 text-slate-100">
      <section className="console-shell mx-auto grid h-[calc(100vh-48px)] min-h-[860px] w-[calc(100vw-48px)] min-w-[980px] max-w-[1440px] grid-rows-[64px_minmax(0,1fr)_150px] gap-4 overflow-hidden rounded-[24px] border border-dock-cyan/20 p-4 shadow-[0_0_55px_rgba(97,244,255,0.14),0_26px_70px_rgba(0,0,0,0.65)] backdrop-blur">
        <header className="flex min-h-0 items-center justify-between gap-4 border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md border border-dock-cyan/35 bg-dock-cyan/10 text-dock-cyan shadow-glow">
              <Radio size={21} />
            </div>
            <div>
              <h1 className="text-lg font-black uppercase leading-none text-white">MoodDock FM</h1>
              <p className="mt-1 text-xs font-bold text-slate-500">来自桌面的私人电台</p>
            </div>
          </div>
          <div className="rounded-md border border-dock-green/30 bg-dock-green/10 px-3 py-2 text-right">
            <p className="text-[10px] font-black text-dock-green">{statusLabel}</p>
            <p className="mt-1 text-[10px] font-bold text-slate-400">
              天气不会变，但心情会变
            </p>
          </div>
        </header>

        <div className="grid min-h-0 gap-4 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)]">
          <section className="grid min-h-0 gap-4 lg:grid-rows-[170px_150px_minmax(230px,1fr)]">
            <ClockHero />
            <PlayerControls />
            <LyricPanel />
          </section>

          <aside className="grid min-h-0 gap-4 lg:grid-rows-[160px_140px_minmax(230px,1fr)]">
            <MoodTransition variant="console" />
            <DjMessage />
            <div className="min-h-0 overflow-hidden rounded-lg border border-white/10 bg-dock-panel/50">
              <QueueList />
            </div>
          </aside>
        </div>

        <footer className="min-h-0 border-t border-white/10">
          <ChatInput variant="console" />
        </footer>
      </section>
    </main>
  );
}
