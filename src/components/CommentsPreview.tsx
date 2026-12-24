import { FeedHeader } from './FeedHeader';
import { useDevice } from './StudioCanvas';
import React, { useRef } from 'react';
import { useCommentState } from '@/hooks/useCommentState';
import type { Comment } from '@/hooks/useCommentState';
import { exportAsImage, copyToClipboard } from '@/lib/export-utils';

import { toast } from 'sonner';

import { InstagramComments } from './comments/InstagramComments';
import { TikTokComments } from './comments/TikTokComments';
import { TwitterComments } from './comments/TwitterComments';
import { YouTubeComments } from './comments/YouTubeComments';
import { Watermark } from '@/components/Watermark';

// Keep deep replies readable on a phone without changing the editable tree.
function flattenReplies(replies: Comment[]): Comment[] {
    return replies.flatMap(reply=>[{...reply, replies:[]},...flattenReplies(reply.replies)]);
}

interface CommentsPreviewProps {
    state: ReturnType<typeof useCommentState>['state'];
}

export interface CommentsPreviewRef {
    handleDownload: () => Promise<void>;
    handleCopy: () => Promise<void>;
    getRef: () => React.RefObject<HTMLDivElement>;
}

export const CommentsPreview = React.forwardRef<CommentsPreviewRef, CommentsPreviewProps>(({ state }, ref) => {
    const previewRef = useRef<HTMLDivElement>(null);
    const device = useDevice();


    React.useImperativeHandle(ref, () => ({
        handleDownload,
        handleCopy,
        getRef: () => previewRef
    }));

    const handleDownload = async () => {
        if (!previewRef.current) return;

        try {
            const saved = await exportAsImage(previewRef.current, {
                scale: 2,
                filename: `veily-comments-${state.platform}-${Date.now()}.png`
            });
            if (saved) toast.success("Mockup downloaded!");
        } catch (err) {
            toast.error("Download failed");
        }
    };

    const handleCopy = async () => {
        if (!previewRef.current) return;

        try {
            const success = await copyToClipboard(previewRef.current, 2);
            if (success) toast.success("Copied to clipboard!");
            else toast.error("Failed to copy image");
        } catch (err) {
            toast.error("Copy failed");
        }
    };

    const preview = {...state,comments:state.comments.map(c=>({...c,replies:flattenReplies(c.replies)}))};
    const renderPlatformPreview = () => {
        switch (state.platform) {
            case 'instagram': return <InstagramComments state={preview} />;
            case 'tiktok': return <TikTokComments state={preview} />;
            case 'twitter': return <TwitterComments state={preview} />;
            case 'youtube': return <YouTubeComments state={preview} />;
            default: return <InstagramComments state={preview} />;
        }
    };

    return (
        <div
            ref={previewRef}
            data-export-root
            data-static-preview
            data-export-theme={state.config.theme}
            data-feed={state.platform} className="comments-preview overflow-hidden rounded-xl [overflow-wrap:anywhere]"
            style={{ width: device === "ios" ? 375 : device === "android" ? 392 : ({ instagram: 400, twitter: 600, tiktok: 400, youtube: 800 })[state.platform] + 32,
            }}
        >
            <div className={device === "desktop" ? "relative p-4" : "relative"}>
                <FeedHeader count={preview.comments.reduce((n,c)=>n+1+c.replies.length,0)} platform={state.platform} dark={state.config.theme === "dark"} comments />
                {renderPlatformPreview()}
                <Watermark isDark={state.config.theme === 'dark'} />
            </div>
        </div>

    );
});
