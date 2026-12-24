import { InstagramPhone } from "./InstagramPhone";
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
    const phone = device === "ios" && state.platform === "instagram";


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
            style={{ width: phone ? 402 : device === "ios" ? 375 : device === "android" ? 392 : ({ instagram: 400, twitter: 600, tiktok: 400, youtube: 800 })[state.platform] + 32,
            }}
        >
            {phone ? (
                <InstagramPhone dark={state.config.theme === "dark"} comments author={state.profiles.find(p => p.isCreator) ?? state.profiles[0]}>
                    {renderPlatformPreview()}
                </InstagramPhone>
            ) : <div className={device === "desktop" ? "relative p-4" : "relative"}>
                <FeedHeader count={preview.comments.reduce((n,c)=>n+1+c.replies.length,0)} platform={state.platform} dark={state.config.theme === "dark"} comments />
                {renderPlatformPreview()}
            </div>}
        </div>

    );
});
