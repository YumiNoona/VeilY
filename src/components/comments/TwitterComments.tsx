import React from 'react';
import { CommentsState, Comment } from '@/hooks/useCommentState';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { ChartNoAxesColumn, Bookmark, Heart, MessageCircle, Repeat2, Share, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface TwitterCommentsProps {
    state: CommentsState;
}

export const TwitterComments: React.FC<TwitterCommentsProps> = ({ state }) => {
    const isDark = state.config.theme === 'dark';

    const renderComment = (comment: Comment, depth = 0): React.ReactNode => {
        const profile = state.profiles.find(p => p.id === comment.userId);
        if (!profile) return null;

        return (
            <div key={comment.id} data-nested={depth>0} className={cn("comment-row flex gap-3 py-3", depth>0 ? "border-l pl-2" : "border-b px-4", isDark ? "border-zinc-800" : "border-gray-100")}>
                <Avatar className="w-10 h-10 shrink-0">
                    <AvatarImage src={profile.avatar} className="object-cover" />
                    <AvatarFallback>{profile.name[0]}</AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 text-[15px]">
                        <span className={cn("truncate font-bold", isDark ? "text-white" : "text-black")}>{profile.name}</span>
                        {profile.verified && <VerifiedBadge platform="twitter" className="w-[18px] h-[18px]" />}
                        <span className={cn("truncate", isDark ? "text-zinc-500" : "text-gray-500")}>@{profile.handle}</span>
                        <span className={isDark ? "text-zinc-500" : "text-gray-500"}>·</span>
                        <span className={isDark ? "text-zinc-500" : "text-gray-500"}>{comment.timeAgo}</span>
                    </div>

                    <div className={cn("mt-0.5 whitespace-pre-wrap text-[15px] leading-normal", isDark ? "text-white" : "text-black")}>
                        {comment.text}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3 max-w-[420px]">
                        <div className={cn("group flex cursor-pointer items-center gap-2 hover:text-blue-500", isDark ? "text-zinc-500" : "text-gray-500")}>
                            <MessageCircle className="w-[18px] h-[18px] group-hover:bg-blue-500/10 rounded-full " />
                        </div>
                        <div className={cn("group flex cursor-pointer items-center gap-2 hover:text-green-500", isDark ? "text-zinc-500" : "text-gray-500")}>
                            <Repeat2 className="w-[18px] h-[18px]" />
                        </div>
                        <div className={cn("group flex cursor-pointer items-center gap-2 hover:text-pink-500", isDark ? "text-zinc-500" : "text-gray-500")}>
                            <Heart className="w-[18px] h-[18px]" />
                            {parseInt(comment.likes) > 0 && <span className="text-xs">{comment.likes}</span>}
                        </div>
                        <div className={cn("group flex cursor-pointer items-center gap-2 hover:text-blue-500", isDark ? "text-zinc-500" : "text-gray-500")}>
                            <ChartNoAxesColumn size={17}/></div><div className="flex items-center gap-3 opacity-60"><Bookmark size={17}/><Share size={17}/>
                        </div>
                    </div>

                    {/* Replies can be rendered below if needed, but Twitter usually links them. For nested view: */}
                    {comment.replies.length > 0 && (
                        <div className="mt-2">
                            {comment.replies.map(reply => renderComment(reply, depth + 1))}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className={cn(
            "w-full max-w-[600px] border rounded-xl overflow-hidden shadow-sm font-sans",
            isDark ? "bg-black border-zinc-800 text-white" : "bg-white border-gray-100 text-black"
        )}>
            {state.comments.map(c => renderComment(c))}
        </div>
    );
};
