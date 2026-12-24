import React from 'react';
import { CommentsState, Comment } from '@/hooks/useCommentState';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Heart, Smile, Image as Photo } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InstagramCommentsProps {
    state: CommentsState;
}

export const InstagramComments: React.FC<InstagramCommentsProps> = ({ state }) => {
    const isDark = state.config.theme === 'dark';

    const renderComment = (comment: Comment, depth = 0): React.ReactNode => {
        const profile = state.profiles.find(p => p.id === comment.userId);
        if (!profile) return null;

        return (
            <div key={comment.id} className="comment-row flex gap-3 mb-5 last:mb-0" data-nested={depth>0}>
                <Avatar className={depth ? "size-6 shrink-0" : "size-9 shrink-0"}>
                    <AvatarImage src={profile.avatar} className="object-cover" />
                    <AvatarFallback>{profile.name[0]}</AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0 font-sans">
                    <div className="flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
                                <strong className="inline-flex items-center gap-1 font-semibold">{profile.handle}
                                    {profile.verified && <VerifiedBadge platform="instagram" className="size-3"/>}
                                </strong>
                                <span className="text-xs opacity-60">{comment.timeAgo}</span>
                                {profile.isCreator && <span className="text-xs opacity-60">Author</span>}
                            </div>
                            <div className="mt-0.5 whitespace-pre-wrap text-[14px] leading-[19px]">{comment.text}</div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-semibold">
                                <span className="opacity-60">Reply</span>
                                {comment.isLikedByAuthor && <span className="flex items-center gap-1 font-medium">
                                    <Heart size={12} className="fill-rose-500 text-rose-500"/><span className="opacity-65">Liked by author</span>
                                </span>}
                            </div>
                        </div>
                        <div className="flex shrink-0 flex-col items-center gap-1 pt-1 opacity-60">
                            <Heart size={16} strokeWidth={1.8}/>
                            {parseInt(comment.likes)>0 && <span data-like-count className="whitespace-nowrap text-xs tabular-nums">{comment.likes}</span>}
                        </div>
                    </div>
                    {comment.replies.length > 0 && (
                        <div className="mt-4 pl-0">
                            {comment.replies.map(reply => renderComment(reply, depth + 1))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className={cn(
            "w-full max-w-[400px] border rounded-xl overflow-hidden shadow-sm bg-white font-sans",
            isDark ? "bg-black border-none text-white" : "border-gray-200 text-black"
        )}>
            <div className="p-4 pb-6">
                {state.comments.map(c => renderComment(c))}
            </div>

            <div className="ig-reactions" aria-hidden="true">
                {['❤️','🙌','🔥','👏','😢','😍','😮','😂'].map(emoji => <span key={emoji}>{emoji}</span>)}
            </div>
            <div className={cn("flex items-center gap-3 border-t p-3", isDark ? "border-zinc-800" : "border-gray-100")}>
                <Avatar className="w-8 h-8">
                    <AvatarImage src={state.profiles[0]?.avatar} className="object-cover" />
                    <AvatarFallback>{state.profiles[0]?.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex min-h-10 flex-1 items-center gap-3 rounded-full border border-current/20 px-3 text-sm"><span className="flex-1 opacity-60">Add a comment…</span><Photo size={20}/><Smile size={20}/></div>
            </div>
        </div>
    );
};
