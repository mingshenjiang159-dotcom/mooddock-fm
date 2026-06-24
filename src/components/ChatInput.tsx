"use client";

import { FormEvent, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { useStationStore } from "@/store/useStationStore";

interface ChatInputProps {
  variant?: "compact" | "console" | "expanded";
}

export function ChatInput({ variant = "expanded" }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const sendFeedback = useStationStore((state) => state.sendFeedback);
  const chatLog = useStationStore((state) => state.chatLog);
  const isTuning = useStationStore((state) => state.isTuning);
  const recentConsoleLog = chatLog.slice(-2);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isTuning) return;
    await sendFeedback(message);
    setMessage("");
  }

  const shellClassName =
    variant === "console"
      ? "grid h-full min-h-0 grid-rows-[minmax(0,1fr)_38px] gap-2 rounded-lg border border-dock-cyan/25 bg-black/80 p-2 shadow-glow backdrop-blur"
      : "sticky bottom-0 rounded-lg border border-dock-cyan/25 bg-black/80 p-3 shadow-glow backdrop-blur";

  return (
    <section className={shellClassName}>
      {variant === "expanded" ? (
        <div className="mb-3 max-h-28 space-y-2 overflow-y-auto pr-1">
          {chatLog.slice(-3).map((item, index) => (
            <p
              className={`rounded-md px-3 py-2 text-[11px] leading-5 ${
                item.role === "user"
                  ? "ml-8 bg-dock-cyan/15 text-dock-cyan"
                  : "mr-6 bg-white/[0.07] text-slate-300"
              }`}
              key={`${item.role}-${index}-${item.message}`}
            >
              {item.message}
            </p>
          ))}
        </div>
      ) : null}
      {variant === "console" ? (
        <div className="min-h-0 rounded-md border border-white/10 bg-dock-panel/65 p-2">
          <div className="mb-1 flex items-center justify-between">
            <p className="text-xs font-black text-dock-cyan">与你的对话</p>
          </div>
          <div className="max-h-[52px] space-y-1 overflow-y-auto pr-1">
            {recentConsoleLog.length > 0 ? (
              recentConsoleLog.map((item, index) => (
                <p
                  className={`truncate whitespace-nowrap rounded-md px-2.5 py-0.5 text-[11px] leading-5 ${
                    item.role === "user"
                      ? "bg-dock-cyan/12 text-dock-cyan"
                      : "bg-white/[0.06] text-slate-300"
                  }`}
                  key={`${item.role}-${index}-${item.message}`}
                >
                  <span className="font-black text-slate-200">
                    {item.role === "user" ? "你：" : "AI："}
                  </span>
                  {item.message}
                </p>
              ))
            ) : (
              <p className="rounded-md bg-white/[0.04] px-2.5 py-1 text-[11px] leading-5 text-slate-400">
                <span className="font-black text-slate-200">AI：</span>
                告诉我你现在的变化，我会保留天气和城市，把电台实时转向。
              </p>
            )}
          </div>
        </div>
      ) : null}
      <form className="flex items-center gap-2" onSubmit={submit}>
        <input
          disabled={isTuning}
          className="h-full min-w-0 flex-1 rounded-md border-white/10 bg-dock-panel px-3 text-sm text-white placeholder:text-slate-600 focus:border-dock-cyan focus:ring-dock-cyan"
          onChange={(event) => setMessage(event.target.value)}
          placeholder="告诉 MoodDock 你现在的变化..."
          value={message}
        />
        <button
          aria-label="发送反馈"
          className="grid h-full w-11 shrink-0 place-items-center rounded-md bg-dock-amber text-black hover:bg-white disabled:cursor-wait disabled:opacity-70"
          disabled={isTuning}
          type="submit"
        >
          {isTuning ? <span className="text-[10px] font-black">...</span> : <SendHorizontal size={18} />}
        </button>
      </form>
    </section>
  );
}
