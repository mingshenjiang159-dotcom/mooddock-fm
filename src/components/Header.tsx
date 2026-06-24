import { Radio, Sparkles } from "lucide-react";

interface HeaderProps {
  actionLabel?: string;
  onAction?: () => void;
}

export function Header({ actionLabel, onAction }: HeaderProps) {
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md border border-dock-cyan/40 bg-dock-cyan/10 text-dock-cyan shadow-glow">
          <Radio size={20} strokeWidth={2.4} />
        </div>
        <div>
          <h1 className="text-[15px] font-black uppercase leading-none tracking-normal text-white">
            MoodDock FM
          </h1>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-normal text-slate-500">
            来自桌面的私人电台
          </p>
        </div>
      </div>
      {actionLabel ? (
        <button
          className="rounded-md border border-dock-cyan/30 bg-dock-cyan/10 px-3 py-2 text-[10px] font-black text-dock-cyan hover:bg-dock-cyan hover:text-black"
          onClick={onAction}
          type="button"
        >
          {actionLabel}
        </button>
      ) : (
        <div className="flex items-center gap-2 rounded-md border border-dock-green/30 bg-dock-green/10 px-2.5 py-2 text-[10px] font-black tracking-normal text-dock-green">
          <Sparkles size={13} />
          本地演示中
        </div>
      )}
    </header>
  );
}
