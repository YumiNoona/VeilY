import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import type { Platform } from "@/types/chat";
import { PlatformIcon } from "@/components/icons/PlatformIcons";

interface PlatformSelectorProps {
  selected: Platform;
  onSelect: (platform: Platform) => void;
}

// Keep tile positions stable when switching the preview.
const platforms: { id: Platform; name: string; color: string; wide?: boolean }[] = [
  { id: 'whatsapp', name: 'WhatsApp', color: '#16b968', wide: true },
  { id: 'imessage', name: 'iMessage', color: '#32c759', wide: true },
  { id: 'instagram', name: 'Instagram', color: '#ec3976' },
  { id: 'telegram', name: 'Telegram', color: '#159fdf' },
  { id: 'snapchat', name: 'Snapchat', color: '#e8b600' },
  { id: 'tiktok', name: 'TikTok', color: '#13bac1' },
  { id: 'discord', name: 'Discord', color: '#6675ff' },
  { id: 'messenger', name: 'Messenger', color: '#1685ff', wide: true },
  { id: 'signal', name: 'Signal', color: '#397bfa' },
  { id: 'slack', name: 'Slack', color: '#ad55bb' },
  { id: 'teams', name: 'Teams', color: '#817ef5' },
  { id: 'reddit', name: 'Reddit', color: '#ff571d' },
  { id: 'x', name: 'X', color: '#8795ae' },
  { id: 'line', name: 'LINE', color: '#00b900' },
  { id: 'wechat', name: 'WeChat', color: '#07c160', wide: true },
  { id: 'tinder', name: 'Tinder', color: '#fe3c72' },
];

export function PlatformSelector({ selected, onSelect }: PlatformSelectorProps) {
  return (
    <div className="app-picker" role="group" aria-label="Chat apps">
      {platforms.map((platform) => {
        const isActive = selected === platform.id;

        return (
          <button
            key={platform.id}
            type="button"
            data-brand={platform.id}
            data-wide={platform.wide}
            style={{ '--brand': platform.color } as CSSProperties}
            aria-pressed={isActive}
            onClick={() => onSelect(platform.id)}
            className="app-choice"
          >
            <PlatformIcon platform={platform.id} className="app-mark" />
            <span>{platform.name}</span>
            {isActive && <Check className="app-check" aria-hidden strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );
}
