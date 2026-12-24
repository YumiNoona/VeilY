import { DeviceStatusBar } from "./DeviceStatusBar";
import { useDevice } from './StudioCanvas';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useRef } from 'react';
import { useStoriesState } from '@/hooks/useStoriesState';
import { cn } from '@/lib/utils';
import { Image as ImageIcon, X, MoreHorizontal, Signal, Wifi } from 'lucide-react';
import { Watermark } from '@/components/Watermark';
import { VerifiedBadge } from '@/components/icons/VerifiedBadge';
import { exportAsImage, copyToClipboard } from '@/lib/export-utils';
import { toast } from 'sonner';

type StoriesState = ReturnType<typeof useStoriesState>['state'];

interface StoriesPreviewProps {
    state: StoriesState;
    onSlideChange?: (index: number) => void;
}

export interface StoriesPreviewRef {
    handleDownload: () => Promise<void>;
    handleCopy: () => Promise<void>;
    getRef: () => React.RefObject<HTMLDivElement>;
}

const StoryFrame: React.FC<{ state: StoriesState; onSlideChange?: (index: number) => void }> = ({ state, onSlideChange }) => {
    const device = useDevice();
    const slide = state.slides[state.activeSlideIndex];
    const isSnap = state.platform === 'snapchat';
    const isWhatsapp = state.platform === 'whatsapp';
    const isMessenger = state.platform === 'messenger';

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (state.activeSlideIndex < state.slides.length - 1) {
            onSlideChange?.(state.activeSlideIndex + 1);
        }
    };

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (state.activeSlideIndex > 0) {
            onSlideChange?.(state.activeSlideIndex - 1);
        }
    };

    const getAvatarContainer = () => {
        if (isSnap) {
            return (
                <div className="w-9 h-9 rounded-full bg-yellow-400 flex items-center justify-center border-2 border-white">
                    <span className="text-black text-[13px] font-bold">{state.username[0]?.toUpperCase()}</span>
                </div>
            );
        }
        if (isWhatsapp) {
            return (
                <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-white shadow-sm">
                    <span className="text-white text-[13px] font-bold">{state.username[0]?.toUpperCase()}</span>
                </div>
            );
        }
        if (isMessenger) {
            return (
                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center border-2 border-white/20">
                    <span className="text-white text-[13px] font-bold">{state.username[0]?.toUpperCase()}</span>
                </div>
            );
        }
        return (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-[2px]">
                <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center">
                    <span className="text-white text-[11px] font-bold">{state.username[0]?.toUpperCase()}</span>
                </div>
            </div>
        );
    };

    return (
        <div className={cn("w-[375px] h-[812px] overflow-hidden bg-black relative select-none group/frame text-white font-sans", device !== "desktop" && state.appearance.showDeviceFrame && "rounded-[40px] border-[8px] border-black")}>
            <div className={cn("w-full h-full overflow-hidden relative", device !== "desktop" && state.appearance.showDeviceFrame && "rounded-[32px]")}>
                {device !== "desktop" && state.appearance.showDeviceStatusBar && <div className="absolute inset-x-0 top-0 z-30"><DeviceStatusBar appearance={{...state.appearance,darkMode:true}} android={device === "android"}/></div>}
                <div style={{ top: device !== "desktop" && state.appearance.showDeviceStatusBar ? 28 : 8 }} className="absolute left-0 right-0 z-50 flex gap-1 px-3">
                    {state.slides.map((_, i) => (
                        <button
                            key={i}
                            aria-label={"Show slide " + (i + 1)}
                            className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden relative cursor-pointer group-hover/frame:h-2 transition-all duration-200"
                            onClick={(e) => { e.stopPropagation(); onSlideChange?.(i); }}
                        >
                            <div
                                className="h-full rounded-full"
                                style={{
                                    width: i < state.activeSlideIndex ? '100%'
                                        : i === state.activeSlideIndex ? '100%' : '0%',
                                    opacity: i === state.activeSlideIndex ? '1' : '0.5',
                                    backgroundColor: isWhatsapp ? '#25D366' : isMessenger ? '#0084FF' : 'white'
                                }}
                            />
                        </button>
                    ))}
                </div>

                <div data-html2canvas-ignore="true" className="absolute inset-0 z-30 flex">
                    <div className="flex-1 h-full cursor-pointer" onClick={handlePrev} />
                    <div className="flex-1 h-full cursor-pointer" onClick={handleNext} />
                </div>

                <div style={{ top: device !== "desktop" && state.appearance.showDeviceStatusBar ? 44 : 24 }} className="absolute left-0 right-0 z-40 flex items-center justify-between px-3">
                    <div className="flex min-w-0 items-center gap-2">
                        {getAvatarContainer()}
                        <div className="flex min-w-0 flex-col">
                            <div className="flex items-center gap-1">
                                <span className="truncate text-white text-[13px] font-semibold tracking-tight">{state.username}</span>
                                {state.verified && <VerifiedBadge platform={state.platform} />}
                            </div>
                            {state.appearance.showTimestamps && <span className="text-white/90 text-[11px] font-medium -mt-0.5">{state.timeAgo}</span>}
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <MoreHorizontal className="text-white w-5 h-5 opacity-80" />
                        <X className="text-white w-5 h-5 opacity-80" />
                    </div>
                </div>

                <div className="absolute inset-0 bg-black">
                    {slide?.imageUrl ? (
                        <img src={slide.imageUrl} className="w-full h-full object-cover select-none" alt="Story" />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white/30">
                            <ImageIcon className="w-14 h-14" />
                            <span className="text-sm font-medium">No image</span>
                        </div>
                    )}
                </div>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/40" />
                <Watermark isDark={true} />

                <div className="absolute bottom-6 left-0 right-0 z-40 px-4 flex flex-col items-center gap-2">
                    {(isWhatsapp || isMessenger) && (
                        <div className="flex flex-col items-center gap-1 animate-bounce duration-1000">
                             <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="m18 15-6-6-6 6"/></svg>
                             <span className="text-white text-[10px] font-bold uppercase tracking-widest">{isMessenger ? 'Reply' : 'Reply'}</span>
                        </div>
                    )}
                    <div className="w-full flex items-center gap-3">
                        <div className={cn(
                            "flex-1 border border-white/40 rounded-full px-4 py-2.5 bg-black/20 backdrop-blur-md transition-colors",
                            isMessenger && "bg-white/10 border-white/20"
                        )}>
                            <span className="text-white/70 text-[13px] font-medium">Send message...</span>
                        </div>
                        <div className="flex gap-4 items-center">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" className="opacity-90"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                            {!isWhatsapp && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" className="opacity-90"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const StoriesPreview = React.forwardRef<StoriesPreviewRef, StoriesPreviewProps>(({ state, onSlideChange }, ref) => {
    const device = useDevice();
    const captureRef = useRef<HTMLDivElement>(null);


    React.useImperativeHandle(ref, () => ({
        handleDownload: async () => {
            if (!captureRef.current) return;
            try {
                const saved = await exportAsImage(captureRef.current, {
                    scale: 2,
                    filename: `veily-story-${state.platform}-${Date.now()}.png`
                });
                if (saved) toast.success("Mockup downloaded!");
            } catch (err) {
                toast.error("Download failed");
            }
        },
        handleCopy: async () => {
            if (!captureRef.current) return;
            try {
                const success = await copyToClipboard(captureRef.current, 2);
                if (success) toast.success("Copied to clipboard!");
                else toast.error("Failed to copy image");
            } catch (err) {
                toast.error("Copy failed");
            }
        },
        getRef: () => captureRef
    }));

    return (
        <div ref={captureRef} data-export-root data-static-preview={state.platform === 'instagram' || state.platform === 'snapchat' || undefined} data-export-theme="dark" className={device === "desktop" ? "flex w-[1040px] items-center justify-center gap-10 bg-[#151515] text-white" : "block relative"}>
            {device === "desktop" && <button aria-label="Previous story" disabled={state.activeSlideIndex === 0} onClick={() => onSlideChange?.(state.activeSlideIndex-1)} className="rounded-full bg-white/30 p-2 disabled:opacity-25"><ChevronLeft/></button>}
            <StoryFrame state={state} onSlideChange={onSlideChange} />
            {device === "desktop" && <button aria-label="Next story" disabled={state.activeSlideIndex >= state.slides.length-1} onClick={() => onSlideChange?.(state.activeSlideIndex+1)} className="rounded-full bg-white/30 p-2 disabled:opacity-25"><ChevronRight/></button>}
        </div>
    );
});

StoriesPreview.displayName = 'StoriesPreview';
