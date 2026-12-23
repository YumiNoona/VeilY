import type { AppearanceSettings } from "@/types/chat";
import { cn } from "@/lib/utils";
import { Signal, Wifi } from "lucide-react";

export const DeviceStatusBar = ({ appearance, android }: { android: boolean; appearance: AppearanceSettings }) => {
  const bgColor = appearance.darkMode ? 'bg-black' : 'bg-white';
  const textColor = appearance.darkMode ? 'text-white' : 'text-black';

  if (android) return <div className={cn("flex h-7 shrink-0 items-center justify-between px-4 text-xs font-medium",bgColor,textColor)}>
    {appearance.statusBarTime || "9:41"}<span className="flex items-center gap-1"><Wifi size={14}/><Signal size={13}/><span className="rounded-md bg-zinc-500/20 px-1 text-[10px]">{appearance.batteryLevel ?? 100}%</span></span>
  </div>;
  return (
    <div className={cn("h-6 px-5 flex items-center justify-between text-[12px] font-medium shrink-0", bgColor, textColor)}>
      <span>{appearance.statusBarTime || '9:41'}</span>
      <div className="flex items-center gap-1">
        <Signal className="w-4 h-4" />
        <Wifi className="w-4 h-4" />
        <div className="flex items-center gap-0.5">
          <div className={cn("w-6 h-3 rounded-sm border relative", appearance.darkMode ? 'border-white' : 'border-black')}>
            <div
              className={cn("absolute left-0.5 top-0.5 bottom-0.5 rounded-[2px]", appearance.darkMode ? 'bg-white' : 'bg-black')}
              style={{ width: `${Math.max(0, Math.min(100, appearance.batteryLevel ?? 100)) * 0.8}%` }}
            />
          </div>
          <div className={cn("w-1 h-1.5 rounded-r-sm", appearance.darkMode ? 'bg-white' : 'bg-black')} />
        </div>
      </div>
    </div>
  );
};
