import { AILogo } from './platforms/AIIdentity';
import { isAIPlatform } from '@/lib/ai-models';
import { DesktopInbox } from './platforms/DesktopInbox';
import { PlatformIcon } from './icons/PlatformIcons';
import type { Design } from '@/hooks/useEditorDraft';
import { Message, Person, Platform, ChatType, DeviceView } from "@/types/chat";
import { cn } from "@/lib/utils";
import { PLATFORM_CHAT_MAP } from "./platforms/index";
import { forwardRef, useMemo, useState, useEffect, useRef, useCallback, type CSSProperties } from "react";
import { Watermark } from "@/components/Watermark";
import { AppearanceSettings } from "@/types/chat";
import { DeviceStatusBar } from "./DeviceStatusBar";

interface ChatPreviewProps {
  design: Design;
  platform: Platform;
  messages: Message[];
  people: Person[];
  activePerson: Person | null;
  chatType: ChatType;
  deviceView: DeviceView;
  appearance: AppearanceSettings;
  aiModel?: string;
  onAiModelChange?: (value: string) => void;
  onUpdateMessage?: (id: string, text: string) => void;
  onRemoveMessage?: (id: string) => void;
  onUpdatePerson?: (person: Person) => void;
  onUpdateAppearance?: (appearance: AppearanceSettings) => void;
  isAnimating?: boolean;
  onAnimationComplete?: () => void;
}

export const ChatPreview = forwardRef<HTMLDivElement, ChatPreviewProps>(
  ({ design, platform, messages, people, activePerson, chatType, deviceView, appearance, aiModel, onAiModelChange, onUpdateMessage, onRemoveMessage, onUpdatePerson, onUpdateAppearance, isAnimating, onAnimationComplete }, ref) => {
    const [visibleCount, setVisibleCount] = useState(messages.length);
    const [isTyping, setIsTyping] = useState(false);
    const complete = useRef(onAnimationComplete);
    useEffect(() => { complete.current = onAnimationComplete; }, [onAnimationComplete]);
    const previewRootRef = useRef<HTMLDivElement | null>(null);

    const setPreviewRef = useCallback((node: HTMLDivElement | null) => {
      previewRootRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    }, [ref]);

    useEffect(() => {
      if (!isAnimating) {
        setIsTyping(false);
        return;
      }
      let timer: number;
      const reveal = (index: number) => {
        setVisibleCount(index);
        const message = messages[index];
        setIsTyping(Boolean(message && !message.isOwn));
        if (!message) {
          timer = window.setTimeout(() => complete.current?.(), 1200 / design.speed);
          return;
        }
        timer = window.setTimeout(() => reveal(index + 1), (message.isOwn ? 650 : 1450) / design.speed);
      };
      reveal(0);
      return () => window.clearTimeout(timer);
    }, [isAnimating, messages, design.speed]);

    const visibleMessages = useMemo(() => isAnimating ? messages.slice(0, visibleCount) : messages,
      [isAnimating, messages, visibleCount]);

    useEffect(() => {
      const frame = requestAnimationFrame(() => {
        const scroller = previewRootRef.current?.querySelector<HTMLElement>('[data-chat-scroll]')
          ?? previewRootRef.current?.querySelector<HTMLElement>('.overflow-y-auto');
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
      });
      const scroller = previewRootRef.current?.querySelector<HTMLElement>('[data-chat-scroll]');
      const observer = new ResizeObserver(() => {
        if (scroller?.clientHeight) scroller.scrollTop = scroller.scrollHeight;
      });
      if (scroller) observer.observe(scroller);
      return () => { observer.disconnect(); cancelAnimationFrame(frame); };
    }, [platform, deviceView, visibleMessages.length, isTyping]);

    const showFrame = deviceView === 'mobile' && (appearance.showDeviceFrame ?? true);
    const showStatusBar = deviceView === 'mobile' && (appearance.showDeviceStatusBar ?? true);

    const deviceStyles = deviceView === 'desktop'
      ? 'w-[1040px] h-[620px]'
      : design.device === 'android' ? 'w-[392px] h-[824px]' : 'w-[375px] h-[756px]';
    const last = visibleMessages[visibleMessages.length - 1];
    const sender = people.find(p => p.id === last?.senderId);

    const PlatformChat = useMemo(() => {
      return PLATFORM_CHAT_MAP[platform] ?? PLATFORM_CHAT_MAP['whatsapp'];
    }, [platform]);

    const chatProps = useMemo(() => ({
      messages: visibleMessages,
      people,
      activePerson,
      chatType,
      deviceView,
      appearance: isTyping ? { ...appearance, isTyping: true } : appearance,
      aiModel,
      onAiModelChange,
      isTyping,
      onUpdateMessage,
      onRemoveMessage,
      onUpdatePerson,
      onUpdateAppearance,
    }), [visibleMessages, people, activePerson, chatType, deviceView, appearance, aiModel, onAiModelChange, isTyping, onUpdateMessage, onRemoveMessage, onUpdatePerson, onUpdateAppearance]);

    const fontSizeMap = { xs: '0.75rem', sm: '0.875rem', base: '1rem', lg: '1.125rem' };
    const fontFamilyMap = { sans: 'ui-sans-serif, system-ui, sans-serif', serif: 'Georgia, serif', mono: 'ui-monospace, monospace' };
    const fontSize = appearance.fontSize && fontSizeMap[appearance.fontSize];
    const fontFamily = appearance.fontFamily && fontFamilyMap[appearance.fontFamily];
    const chatStyle = {
      '--chat-message-font-size': fontSize,
      '--chat-message-font-family': fontFamily,
    } as CSSProperties;

    return (
      <div
        ref={setPreviewRef}
        data-export-root
        data-platform={platform}
        data-playing={isAnimating || undefined}
        data-export-theme={appearance.darkMode ? "dark" : "light"}
        data-custom-size={fontSize ? "" : undefined}
        data-custom-font={fontFamily ? "" : undefined}
        style={chatStyle}
        className={cn(
          "chat-preview-shell overflow-hidden",
          appearance.darkMode && "dark",
          showFrame && !appearance.transparentBackground ? "rounded-[40px] border-[8px] border-black bg-black" : "rounded-xl",
          !showFrame && !appearance.transparentBackground && "ring-1 ring-black/5",
          appearance.transparentBackground && "bg-transparent border-transparent",
          deviceStyles
        )}
      >
        <div className={cn(
          "w-full h-full overflow-hidden flex flex-col relative",
          showFrame ? "rounded-[32px]" : "rounded-xl",
          !appearance.transparentBackground && (appearance.darkMode ? "bg-black" : "bg-white")
        )}>
          {showStatusBar && <DeviceStatusBar android={design.device === "android"} appearance={appearance} />}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {deviceView === "desktop" && <DesktopInbox platform={platform} person={activePerson} message={last} dark={appearance.darkMode} hour24={appearance.use24HourFormat}/>}
            <div className="app-conversation min-w-0 flex-1"><PlatformChat {...chatProps} /></div>
          </div>
          {showStatusBar && <div className={cn("flex h-4 shrink-0 items-center justify-center", appearance.darkMode ? "bg-black" : "bg-white")}><span className={cn("h-1 rounded-full", design.device === "ios" ? "w-32" : "w-24", appearance.darkMode ? "bg-white" : "bg-black")}/></div>}
          {isTyping && isAIPlatform(platform) && <div className="absolute bottom-24 left-6 animate-pulse rounded-full bg-zinc-500/15 px-3 py-2 text-xs text-zinc-500">Thinking…</div>}
          {isAnimating && design.notify && last && !last.isOwn && <div key={last.id} className="mock-notification absolute z-30 flex items-center gap-3 rounded-2xl bg-zinc-100/95 p-3 text-sm text-zinc-950 shadow-lg">
            {isAIPlatform(platform) ? <AILogo provider={platform} size={32}/> : <PlatformIcon platform={platform} className="h-8 w-8 shrink-0"/>}<div className="min-w-0 flex-1"><div className="flex gap-2"><strong className="flex-1 truncate">{sender?.name}</strong><small>now</small></div><div className="truncate">{last.text || (last.isVoiceNote ? "Voice message" : "Photo")}</div></div>
          </div>}
          <Watermark isDark={appearance.darkMode} />
        </div>
      </div>
    );
  }
);
ChatPreview.displayName = 'ChatPreview';
