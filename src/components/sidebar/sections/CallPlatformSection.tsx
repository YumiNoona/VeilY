import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Video } from 'lucide-react';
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
    <AccordionItem value="app" className="border rounded-xl bg-card shadow-sm overflow-hidden">
      <AccordionTrigger className="hover:no-underline px-3 py-3 hover:bg-muted/50 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Video className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="text-base font-semibold">Call app</span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-3 pb-3 pt-1">
        <div className="grid grid-cols-2 gap-2">
          {callPlatforms.map(item => {
            const active = item.id === platform;
            return (
              <button
                key={item.id} data-brand={item.id}
                onClick={() => onPlatformChange(item.id)}
                aria-pressed={active}
                className={item.id === "meet" ? "app-choice col-span-2" : "app-choice"}
              >
                <PlatformIcon platform={item.id} className={item.color} />
                {item.name}
              </button>
            );
          })}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
