import { InstagramPhone } from "./InstagramPhone";
import { FeedHeader } from './FeedHeader';
import { useDevice } from './StudioCanvas';
import React, { useRef } from 'react';
import { SocialPostState, SocialPlatform } from '@/hooks/useSocialPostState';
import { TwitterPost } from './social/TwitterPost';
import { InstagramPost } from './social/InstagramPost';
import { LinkedInPost } from './social/LinkedInPost';
import { FacebookPost } from './social/FacebookPost';
import { RedditPost } from './social/RedditPost';
import { Download, Copy, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportAsImage, copyToClipboard } from '@/lib/export-utils';
import { toast } from 'sonner';

interface SocialPostPreviewProps {
    state: SocialPostState;
}

export interface SocialPostPreviewRef {
    handleDownload: () => Promise<void>;
    handleCopy: () => Promise<void>;
    getRef: () => React.RefObject<HTMLDivElement>;
}

export const SocialPostPreview = React.forwardRef<SocialPostPreviewRef, SocialPostPreviewProps>(({ state }, ref) => {
    const previewRef = useRef<HTMLDivElement>(null);
    const device = useDevice();
    const phone = device === "ios" && state.platform === "instagram";


    React.useImperativeHandle(ref, () => ({
        handleDownload,
        handleCopy,
        getRef: () => previewRef
    }));

    const getPlatformComponent = (platform: SocialPlatform) => {
        switch (platform) {
            case 'twitter': return TwitterPost;
            case 'instagram': return InstagramPost;
            case 'linkedin': return LinkedInPost;
            case 'facebook': return FacebookPost;
            case 'reddit': return RedditPost;
            default: return TwitterPost;
        }
    };

    const PostComponent = getPlatformComponent(state.platform);

    const handleDownload = async () => {
        if (!previewRef.current) return;
        try {
            const saved = await exportAsImage(previewRef.current, {
                scale: 2,
                filename: `veily-${state.platform}-post-${Date.now()}.png`
            });
            if (saved) toast.success("Mockup downloaded!");
        } catch (err) {
            toast.error("Failed to download image");
        }
    };

    const handleCopy = async () => {
        if (!previewRef.current) return;
        try {
            const success = await copyToClipboard(previewRef.current, 2);
            if (success) toast.success("Image copied to clipboard!");
            else toast.error("Failed to copy image");
        } catch (err) {
            toast.error("Failed to copy image");
        }
    };

    return (
        <div
            ref={previewRef}
            data-export-root
            data-static-preview
            data-export-theme={state.config.theme}
            data-feed={state.platform} className="post-preview overflow-hidden rounded-xl [overflow-wrap:anywhere]"
            style={{ width: phone ? 402 : device === "ios" ? 375 : device === "android" ? 392 : ({ instagram: 400, twitter: 600, facebook: 500, linkedin: 550, reddit: 650 })[state.platform] + 32,
                backgroundColor: state.config.transparentBackground ? 'transparent' : state.config.theme === 'dark' ? '#09090b' : '#fff',
            }}
        >
            {phone ? (
                <InstagramPhone dark={state.config.theme === "dark"} author={state.author}>
                    <PostComponent state={state}/>
                </InstagramPhone>
            ) : <div className={device === "desktop" ? "relative p-4" : "relative"}>
                <FeedHeader platform={state.platform} dark={state.config.theme === "dark"} />
                <PostComponent state={state} />
            </div>}
        </div>

    );
});
