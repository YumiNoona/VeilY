import React from 'react';
import { SocialPostState, ThreadItem } from '@/hooks/useSocialPostState';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Bookmark, MessageCircle, Repeat2, ChartNoAxesColumn, Share, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { format } from 'date-fns';

interface TwitterPostProps {
    state: SocialPostState;
}

export const TwitterPost: React.FC<TwitterPostProps> = ({ state }) => {
    const isDark = state.config.theme === 'dark';

    const rows = state.threadItems.filter(item=>!item.parentId)
        .flatMap(parent=>[parent,...state.threadItems.filter(child=>child.parentId===parent.id)]);
    return (
        <div className={cn("w-full max-w-[600px] border overflow-hidden text-[15px]",
            isDark ? "bg-black border-zinc-800 text-white" : "bg-white border-gray-100 text-black")}>
            <div className="px-4 pt-3">
                <div className="flex items-center gap-3">
                    <Avatar className="size-10">
                        <AvatarImage src={state.author.avatar} className="object-cover" />
                        <AvatarFallback>{state.author.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1 leading-5">
                        <div className="flex items-center gap-1 font-bold">
                            <span className="truncate">{state.author.name}</span>
                            {state.author.verified && <VerifiedBadge platform="twitter" className="size-[18px]"/>}
                        </div>
                        <div className="truncate opacity-60">@{state.author.handle.replace(/^@/,'')}</div>
                    </div>
                    <MoreHorizontal size={20} className="opacity-60"/>
                </div>
                <div className="mt-3 whitespace-pre-wrap text-[17px] leading-[23px]">{state.content.text}</div>
                {state.content.image && <img src={state.content.image} alt="Post content"
                    className="mt-3 max-h-[500px] w-full rounded-2xl border border-current/10 object-cover"/>}
                <div className="flex flex-wrap items-center gap-1.5 py-3 text-sm">
                    <span className="opacity-60">{format(state.content.date,'h:mm a · MMM d, yyyy')}</span>
                    {state.metrics.views && <><span className="opacity-60">·</span>
                        <strong>{state.metrics.views}</strong><span className="opacity-60">Views</span></>}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-current/10 py-3 text-[13px] tabular-nums opacity-70">
                    <span className="inline-flex items-center gap-1.5"><MessageCircle size={19}/>{state.metrics.comments}</span>
                    <span className="inline-flex items-center gap-1.5"><Repeat2 size={20}/>{state.metrics.reposts}</span>
                    <span className="inline-flex items-center gap-1.5"><Heart size={19}/>{state.metrics.likes}</span>
                    <Bookmark size={19}/><Share size={19}/>
                </div>
            </div>

            {/* Render Thread Items */}
            {state.threadItems.length > 0 && (
                <div className={cn("border-t flex flex-col", isDark ? "border-zinc-800" : "border-gray-100")}>
                    {rows.map((item, idx) => (
                        <TwitterThreadNode 
                            key={item.id} 
                            item={item} 
                            isDark={isDark} 
                            isLast={idx === rows.length - 1}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const TwitterThreadNode = React.memo(({ item, isDark, isLast }: { item: ThreadItem, isDark: boolean, isLast: boolean }) => {
    return (
        <div className={cn("p-4 flex gap-3 relative", item.parentId && "ml-8 border-l border-current/15", !isLast && isDark ? "border-b border-zinc-800" : (!isLast ? "border-b border-gray-100" : ""))}>
            <div className="flex flex-col items-center">
                <Avatar className="w-10 h-10 z-10 bg-background">
                    <AvatarImage src={item.author.avatar} className="object-cover" />
                    <AvatarFallback>{item.author.name[0]}</AvatarFallback>
                </Avatar>
                
                {item.isThreadContinuation && !isLast && (
                    <div className={cn("w-0.5 extend-to-bottom absolute top-14 bottom-0 z-0", isDark ? "bg-zinc-800" : "bg-gray-200")} />
                )}
            </div>
            
            {item.isThreadContinuation && (
                <div className={cn("w-0.5 absolute top-0 bottom-[calc(100%-1rem)] left-9 -translate-x-1/2 z-0", isDark ? "bg-zinc-800" : "bg-gray-200")} />
            )}

            <div className="flex-1 min-w-0 pb-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 overflow-hidden">
                        <span className="font-bold truncate">{item.author.name}</span>
                        {item.author.verified && (
                            <VerifiedBadge platform="twitter" className="w-[18px] h-[18px]" />
                        )}
                        <span className={cn("truncate", isDark ? "text-zinc-500" : "text-gray-500")}>@{item.author.handle}</span>
                        <span className={cn("text-xs mx-1", isDark ? "text-zinc-500" : "text-gray-500")}>·</span>
                        <span className={cn("shrink-0 whitespace-nowrap text-sm", isDark ? "text-zinc-500" : "text-gray-500")}>
                            {format(item.content.date, 'MMM d')}
                        </span>
                    </div>
                </div>

                <div className="mt-1 whitespace-pre-wrap text-[15px] leading-normal">
                    {item.content.text}
                </div>
                
                {item.content.image && (
                    <div className="mt-3 rounded-2xl overflow-hidden border border-opacity-10 border-gray-500">
                        <img src={item.content.image} alt="Thread image" className="w-full h-auto object-cover max-h-[500px]" />
                    </div>
                )}

                <div className="flex items-center justify-between mt-3 max-w-[420px]">
                    <div className="flex items-center gap-2 group"><MessageCircle className={cn("w-[18px] h-[18px]", isDark ? "text-zinc-600" : "text-gray-400")} /></div>
                    <div className="flex items-center gap-2 group"><Repeat2 className={cn("w-[18px] h-[18px]", isDark ? "text-zinc-600" : "text-gray-400")} /></div>
                    <div className="flex items-center gap-1 group cursor-pointer">
                        <Heart className={cn("w-[18px] h-[18px]", isDark ? "text-zinc-600" : "text-gray-400")} />
                        {parseInt(item.metrics.likes) > 0 && <span className={cn("text-[15px]", isDark ? "text-zinc-600" : "text-gray-400")}>{item.metrics.likes}</span>}
                    </div>
                    <div className="flex items-center gap-2 group"><ChartNoAxesColumn className={cn("w-[18px] h-[18px]", isDark ? "text-zinc-600" : "text-gray-400")} /></div>
                    <div className="flex items-center gap-2 group"><Share className={cn("w-[18px] h-[18px]", isDark ? "text-zinc-600" : "text-gray-400")} /></div>
                </div>
            </div>
        </div>
    );
});
 
