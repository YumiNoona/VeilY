import React from 'react';
import { SocialPostState, ThreadItem } from '@/hooks/useSocialPostState';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, ThumbsUp, MessageSquare, Forward, MoreHorizontal, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { formatDistanceToNow } from 'date-fns';

interface FacebookPostProps {
    state: SocialPostState;
}

export const FacebookPost: React.FC<FacebookPostProps> = ({ state }) => {
    const isDark = state.config.theme === 'dark';

    const renderReply = (item: ThreadItem): React.ReactNode => (
        <div key={item.id} className="flex gap-2">
            <Avatar className={item.parentId ? 'size-7':'size-9'}>
                <AvatarImage src={item.author.avatar} className="object-cover"/>
                <AvatarFallback>{item.author.name[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
                <div className={cn('w-fit max-w-full rounded-[18px] px-3 py-2 text-[15px] leading-5',isDark?'bg-[#393a3b]':'bg-[#f0f2f5]')}>
                    <strong className="flex items-center gap-1 text-[13px]">{item.author.name}{item.author.verified && <VerifiedBadge platform="facebook" className="size-3"/>}</strong>
                    <div className="whitespace-pre-wrap">{item.content.text}</div>
                    {item.content.image && <img className="mt-1 rounded-xl" src={item.content.image} alt=""/>}
                </div>
                <div className="mb-3 mt-1 flex flex-wrap items-center gap-3 pl-3 text-xs font-semibold opacity-70">
                    <span className="font-normal">{formatDistanceToNow(item.content.date)}</span>Like<span>Reply</span>
                    {parseInt(item.metrics.likes)>0 && <span className="flex items-center gap-1"><ThumbsUp size={12} className="text-blue-500"/>{item.metrics.likes}</span>}
                </div>
                {state.threadItems.filter(child=>child.parentId===item.id).map(renderReply)}
            </div>
        </div>
    );

    return (
        <div className={cn(
            "w-full max-w-[500px] rounded-lg overflow-hidden shadow-sm font-sans",
            isDark ? "bg-[#242526] text-white" : "bg-white text-[#050505] shadow-md border border-gray-200"
        )}>
            {/* Header */}
            <div className="p-3 pb-2 flex gap-2">
                <Avatar className="w-10 h-10 rounded-full">
                    <AvatarImage src={state.author.avatar} className="object-cover" />
                    <AvatarFallback>{state.author.name[0]}</AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-1">
                                <span className="font-semibold text-[15px] hover:underline cursor-pointer leading-tight">
                                    {state.author.name}
                                </span>
                                {state.author.verified && (
                                    <VerifiedBadge platform="facebook" className="w-3.5 h-3.5 text-blue-500" />
                                )}
                            </div>
                            <div className={cn("flex items-center gap-1 text-[15px] leading-tight", isDark ? "text-gray-400" : "text-gray-500")}>
                                <span className="hover:underline cursor-pointer">{formatDistanceToNow(state.content.date)}</span>
                                <span>·</span>
                                <Globe className="w-3 h-3" />
                            </div>
                        </div>
                        <span data-mock-control className={cn("rounded-full p-2 transition-colors", isDark ? "hover:bg-zinc-700" : "hover:bg-gray-100")}>
                            <MoreHorizontal className={cn("h-5 w-5", isDark ? "text-gray-400" : "text-gray-500")} />
                        </span>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="px-3 pb-2 whitespace-pre-wrap text-[15px]">
                {state.content.text}
            </div>

            {/* Image */}
            {state.content.image && (
                <div className="w-full">
                    <img src={state.content.image} alt="Content" className="w-full h-auto object-cover" />
                </div>
            )}

            {/* Stats Line */}
            <div className={cn("flex items-center justify-between px-4 py-2.5 text-[15px]", isDark ? "text-gray-400" : "text-gray-500")}>
                <div className="flex items-center gap-1.5 cursor-pointer hover:underline">
                    <div className="flex -space-x-1">
                    <div className="z-10 rounded-full bg-blue-500 p-1">
                        <ThumbsUp className="w-2.5 h-2.5 text-white fill-current" />
                    </div>
                    <div className="grid h-[18px] w-[18px] place-items-center rounded-full bg-rose-500 text-[11px] text-white"><Heart size={11} fill="currentColor"/></div>
                    </div>
                    <span>{state.metrics.likes}</span>
                </div>
                <div className="flex gap-3 cursor-pointer">
                    <span className="hover:underline">{state.metrics.comments} comments</span>
                    <span className="hover:underline">{state.metrics.reposts} shares</span>
                </div>
            </div>

            <div className="px-3">
                <div className={cn("h-px w-full", isDark ? "bg-zinc-700" : "bg-gray-200")} />
            </div>

            {/* Action Buttons */}
            <div className="px-1 py-1 flex items-center justify-between">
                <ActionButton icon={ThumbsUp} label="Like" isDark={isDark} />
                <ActionButton icon={MessageSquare} label="Comment" isDark={isDark} />
                <ActionButton icon={Forward} label="Share" isDark={isDark} />
            </div>
            {!!state.threadItems.length && <div className="border-t border-current/10 px-3 pt-3">
                {state.threadItems.filter(item=>!item.parentId).map(renderReply)}
            </div>}

        </div>
    );
};

const ActionButton = ({ icon: Icon, label, isDark }: { icon: React.ElementType, label: string, isDark: boolean }) => (
    <span data-mock-control className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-md px-1 py-2 text-[14px] font-semibold transition-colors", isDark ? "text-gray-300 hover:bg-zinc-700" : "text-gray-600 hover:bg-gray-100")}>
        <Icon className="w-5 h-5" />
        <span>{label}</span>
    </span>
);
