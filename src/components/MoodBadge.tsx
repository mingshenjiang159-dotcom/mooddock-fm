import { clsx } from "clsx";

interface MoodBadgeProps {
  children: React.ReactNode;
  tone?: "cyan" | "green" | "amber" | "pink" | "muted";
}

const toneClasses = {
  cyan: "border-dock-cyan/40 bg-dock-cyan/10 text-dock-cyan",
  green: "border-dock-green/40 bg-dock-green/10 text-dock-green",
  amber: "border-dock-amber/40 bg-dock-amber/10 text-dock-amber",
  pink: "border-dock-pink/40 bg-dock-pink/10 text-dock-pink",
  muted: "border-white/10 bg-white/5 text-slate-300"
};

export function MoodBadge({ children, tone = "muted" }: MoodBadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded border px-2 py-1 text-[10px] font-semibold uppercase leading-none tracking-normal",
        toneClasses[tone]
      )}
    >
      {children}
    </span>
  );
}
