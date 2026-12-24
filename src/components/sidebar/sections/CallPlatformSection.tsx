import { pillStyle } from "@/lib/pill-style";
import { PlatformIcon } from '@/components/icons/PlatformIcons';
import { CallPlatform } from '@/types/chat';

interface CallPlatformSectionProps {
  platform: CallPlatform;
  onPlatformChange: (platform: CallPlatform) => void;
}

const callPlatforms: Array<{
  id: CallPlatform;
  name: string;
  color: string;
}> = [
  { id: 'whatsapp', name: 'WhatsApp', color: 'text-[#25d366]' },
  { id: 'discord', name: 'Discord', color: 'text-[#5865f2]' },
  { id: 'facetime', name: 'FaceTime', color: 'text-[#34c759]' },
  { id: 'zoom', name: 'Zoom', color: 'text-[#2d8cff]' },
  { id: 'meet', name: 'Google Meet', color: 'text-[#1a73e8]' },
];

export function CallPlatformSection({ platform, onPlatformChange }: CallPlatformSectionProps) {
  return (
    <div className="network-picker"><div role="group" aria-label="Call app" className="network-tabs" style={pillStyle(callPlatforms.map(item => item.id), platform)}>
          {callPlatforms.map(item => {
            const active = item.id === platform;
            return (
              <button
                key={item.id} data-brand={item.id}
                onClick={() => onPlatformChange(item.id)}
                aria-pressed={active}
                type="button" aria-label={item.name}
              >
                <PlatformIcon platform={item.id} className={item.color} />
              </button>
            );
          })}
    </div></div>
  );
}
