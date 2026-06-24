"use client";

import { useEffect, useState } from "react";
import { formatClock, formatDateLine } from "@/lib/utils/time";

interface ClientClockProps {
  variant?: "hero" | "compact";
}

export function ClientClock({ variant = "hero" }: ClientClockProps) {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setNow(new Date());

    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(id);
  }, []);

  const clockText = mounted && now ? formatClock(now) : "--:--";
  const dateText = mounted && now ? formatDateLine(now) : "--月--日 --";

  if (variant === "compact") {
    return (
      <div>
        <div className="pixel-time text-[54px] font-black leading-none text-dock-cyan">
          {clockText}
        </div>
        <p className="mt-1 text-[10px] font-bold text-slate-500">{dateText}</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-bold text-slate-400">{dateText}</p>
      <div className="pixel-time mt-2 text-[64px] font-black leading-none text-dock-cyan lg:text-[68px]">
        {clockText}
      </div>
    </div>
  );
}
