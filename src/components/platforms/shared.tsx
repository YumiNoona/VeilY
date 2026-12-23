import { useDevice } from '../StudioCanvas';
import { ArrowLeft, ChevronLeft, MoreHorizontal, MoreVertical } from 'lucide-react';
import { Play } from "lucide-react";
import { EditableText } from "@/components/ui/EditableText";
/* eslint-disable react-refresh/only-export-components -- shared renderer helpers and small components form one public module */
import { Message, Person, AppearanceSettings, ChatType, DeviceView } from "@/types/chat";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export interface PlatformChatProps {
  messages: Message[];
  people: Person[];
  activePerson: Person | null;
  chatType: ChatType;
  appearance: AppearanceSettings;
  deviceView?: DeviceView;
  isTyping?: boolean;
  onUpdateMessage?: (id: string, text: string) => void;
  onRemoveMessage?: (id: string) => void;
  onUpdateAppearance?: (appearance: AppearanceSettings) => void;
  onUpdatePerson?: (person: Person) => void;
}

// Shared helpers
export const getSenderName = (senderId: string, people: Person[]) => {
  return people.find(p => p.id === senderId)?.name || 'Unknown';
};

export const getSenderAvatar = (senderId: string, people: Person[]) => {
  const avatar = people.find(p => p.id === senderId)?.avatar;
  return avatar || null; // normalize '' to null to prevent broken <img> requests
};

export const formatTime = (date: Date | string | number, use24Hour: boolean) => {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "";
  return format(d, use24Hour ? 'HH:mm' : 'h:mm a');
};

export const isSameDay = (d1: Date, d2: Date) => {
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();
};

export const formatDateSeparator = (date: Date) => {
  const now = new Date();
  if (isSameDay(date, now)) return "TODAY";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) return "YESTERDAY";
  return format(date, 'MMMM d, yyyy');
};

// Avatar component with null/empty guard
export const Avatar = ({ person, size = 'md', className = '' }: { person?: Person | null; size?: 'sm' | 'md' | 'lg'; className?: string }) => {
  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-10 h-10 text-lg',
    lg: 'w-12 h-12 text-xl',
  };

  if (person?.avatar) {
    return <img src={person.avatar} alt={person.name} className={cn("rounded-full object-cover", sizeClasses[size], className)} />;
  }

  return (
    <div className={cn("rounded-full bg-[#6b7c85] flex items-center justify-center font-medium text-[#cfd8dc]", sizeClasses[size], className)}>
      {person?.name?.charAt(0) || 'U'}
    </div>
  );
};

// Get wallpaper style
export const getWallpaperStyle = (appearance: AppearanceSettings) => {
  if (appearance.wallpaperUrl) {
    return {
      backgroundImage: `url(${appearance.wallpaperUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  return {};
};

/** Compact audio attachment for apps without a dedicated voice-note renderer. */
export function MessageContent({ message, onUpdateMessage }: {
  message: Message;
  onUpdateMessage?: PlatformChatProps['onUpdateMessage'];
}) {
  if (message.isVoiceNote) {
    return (
      <span className="inline-flex max-w-full items-center gap-2 align-middle">
        <Play className="h-4 w-4 shrink-0 fill-current" />
        <svg width="104" height="24" viewBox="0 0 104 24" className="min-w-0">
          {[4,9,16,12,18,22,7,10,16,9,4,8,14,21,17,12,8,4,11,17,13,6,10,8,5].map((height, i) =>
            <rect key={i} x={i * 4 + 1} y={12 - height / 2} width="2.5" height={height} rx="1.25" fill="currentColor" />
          )}
        </svg>
        <span className="text-xs tabular-nums">{message.voiceDuration || '0:12'}</span>
      </span>
    );
  }
  if (!message.text && message.image) return null;
  return onUpdateMessage
    ? <EditableText value={message.text} onSave={text => onUpdateMessage(message.id, text)} multiline />
    : <>{message.text}</>;
}

export function BackIcon({ className }: { className?: string }) {
  const device = useDevice();
  if (device === 'desktop') return null;
  const Icon = device === 'ios' ? ChevronLeft : ArrowLeft;
  return <Icon className={cn('h-6 w-6 shrink-0', className)} />;
}

export function OptionsIcon({ className }: { className?: string }) {
  const Icon = useDevice() === 'android' ? MoreVertical : MoreHorizontal;
  return <Icon className={className}/>;
}
