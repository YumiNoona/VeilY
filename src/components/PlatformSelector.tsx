import { Platform } from "@/types/chat";
import { PlatformIcon } from "@/components/icons/PlatformIcons";

interface PlatformSelectorProps {
  selected: Platform;
  onSelect: (platform: Platform) => void;
}

// Platform data with proper brand colors
const platforms: { id: Platform; name: string; color: string }[] = [
  { id: 'discord', name: 'Discord', color: 'text-[#5865F2]' },
  { id: 'imessage', name: 'iMessage', color: 'text-[#34C759]' },
  { id: 'instagram', name: 'Instagram', color: 'text-[#E4405F]' },
  { id: 'line', name: 'LINE', color: 'text-[#00B900]' },
  { id: 'messenger', name: 'Messenger', color: 'text-[#0084FF]' },
  { id: 'teams', name: 'Teams', color: 'text-[#6264A7]' },
  { id: 'reddit', name: 'Reddit', color: 'text-[#FF4500]' },
  { id: 'signal', name: 'Signal', color: 'text-[#3A76F0]' },
  { id: 'slack', name: 'Slack', color: 'text-[#4A154B]' },
  { id: 'snapchat', name: 'Snapchat', color: 'text-[#000000]' },
  { id: 'telegram', name: 'Telegram', color: 'text-[#0088CC]' },
  { id: 'tiktok', name: 'TikTok', color: 'text-[#000000]' },
  { id: 'tinder', name: 'Tinder', color: 'text-[#FE3C72]' },
  { id: 'wechat', name: 'WeChat', color: 'text-[#07C160]' },
  { id: 'whatsapp', name: 'WhatsApp', color: 'text-[#25D366]' },
  { id: 'x', name: 'X', color: 'text-[#000000]' },
];

export function PlatformSelector({ selected, onSelect }: PlatformSelectorProps) {
  return (
    <div className="app-picker grid grid-cols-2 gap-2">
      {platforms.map((platform) => {
        const isActive = selected === platform.id;

        return (
          <button
            key={platform.id} data-brand={platform.id}
            aria-pressed={isActive}
            onClick={() => onSelect(platform.id)}
            className="app-choice"
          >
            <PlatformIcon platform={platform.id} className={platform.color} />
            <span>{platform.name}</span>
          </button>
        );
      })}
    </div>
  );
}
