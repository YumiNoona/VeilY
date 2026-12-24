import React from 'react';
import { getAvatarUrl } from '@/lib/avatar-utils';
import { useCommentState, CommentPlatform, Profile, Comment } from '@/hooks/useCommentState';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Linkedin, Facebook, Youtube, Plus, Trash2, Upload, MessageSquare, Heart, Clock, RotateCcw, Wand2, Users, Palette, MessageCircle, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { COMMENT_TEMPLATES } from '@/lib/templates/template_files/comments';

import { SmartFillModal } from './modals/SmartFillModal';
import { ParsedChat } from '@/lib/parsers';
import { PlatformIcon } from './icons/PlatformIcons';

// Mapping TikTok icon manually or using a similar one since Lucide might not have it or it's named differently
// For now using MessageSquare as placeholder if TikTok not available, but let's check basic icons.
// Lucide doesn't have TikTok. We needed SVGs for badges, maybe good to have SVGs for tabs too?
// For now, straightforward text or available icons.

interface CommentsSidebarProps {
    state: ReturnType<typeof useCommentState>['state'];
    setPlatform: ReturnType<typeof useCommentState>['setPlatform'];
    setConfig: ReturnType<typeof useCommentState>['setConfig'];
    addProfile: ReturnType<typeof useCommentState>['addProfile'];
    updateProfile: ReturnType<typeof useCommentState>['updateProfile'];
    removeProfile: ReturnType<typeof useCommentState>['removeProfile'];
    addComment: (parentId?: string) => void;
    updateComment: (id: string, updates: Partial<Comment>) => void;
    deleteComment: (id: string) => void;
    onReset?: () => void;
    onTemplateLoad?: (template: any) => void;
    onRandomize?: () => void;
}

export const CommentsSidebar: React.FC<CommentsSidebarProps> = ({
    state,
    setPlatform,
    setConfig,
    addProfile,
    updateProfile,
    removeProfile,
    addComment,
    updateComment,
    deleteComment,
    onReset,
    onTemplateLoad,
    onRandomize,
}) => {
    const [isSmartFillOpen, setIsSmartFillOpen] = React.useState(false);

    const handleSmartFillSuccess = (data: ParsedChat) => {
        if (!data.messages.length) return;
        const profiles = data.participants.map((person, index) => ({
            id: person.id, name: person.name, avatar: person.avatar || getAvatarUrl(person.name),
            handle: person.name.toLowerCase().replace(/\s+/g, ''), verified: false, isCreator: index === 0,
        }));
        if (!profiles.length) profiles.push({ ...state.profiles[0], isCreator: true });
        onTemplateLoad?.({
            ...state, profiles,
            comments: data.messages.map(message => ({
                id: message.id, userId: profiles.find(p => p.id === message.senderId)?.id ?? profiles[0].id,
                text: message.text, likes: '0', timeAgo: 'Just now', replies: [],
            })),
        });
    };
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handlePlatformChange = (val: CommentPlatform) => {
        setPlatform(val);
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>, profileId: string) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                updateProfile(profileId, { avatar: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const renderCommentEditor = (comment: Comment, depth = 0) => {
        const commenter = state.profiles.find(p => p.id === comment.userId) || state.profiles[0];

        return (
            <div key={comment.id} className="border-l-2 border-border pl-2 mb-4 relative">
                <div className="grid gap-3 mb-2">
                    <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
                        <Select
                            value={comment.userId}
                            onValueChange={(val) => updateComment(comment.id, { userId: val })}
                        >
                            <SelectTrigger className="h-10 text-sm font-medium col-span-3 w-full bg-background border-zinc-200">
                                <SelectValue placeholder="Select User" />
                            </SelectTrigger>
                            <SelectContent>
                                {state.profiles.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="flex min-w-0 items-center gap-1.5 relative">
                            <Heart className="w-4 h-4 text-muted-foreground absolute left-2.5 pointer-events-none" />
                            <Input
                                className="h-10 text-sm min-w-0 w-full pl-8 bg-background border-zinc-200"
                                placeholder="Likes"
                                value={comment.likes}
                                onChange={(e) => updateComment(comment.id, { likes: e.target.value })}
                            />
                        </div>
                        <div className="flex min-w-0 items-center gap-1.5 relative">
                            <Clock className="w-4 h-4 text-muted-foreground absolute left-2.5 pointer-events-none" />
                            <Input
                                className="h-10 text-sm min-w-0 w-full pl-8 bg-background border-zinc-200"
                                placeholder="Time"
                                value={comment.timeAgo}
                                onChange={(e) => updateComment(comment.id, { timeAgo: e.target.value })}
                            />
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            aria-label="Delete comment"
                            onClick={() => deleteComment(comment.id)}
                        >
                            <Trash2 className="w-3 h-3" />
                        </Button>
                    </div>

                    <Textarea
                        className="text-sm font-medium min-h-[70px] bg-background border-zinc-200 leading-relaxed"
                        value={comment.text}
                        onChange={(e) => updateComment(comment.id, { text: e.target.value })}
                        placeholder="Comment text..."
                    />

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Platform specific toggles? e.g. Liked by author */}
                        {(state.platform === 'instagram' || state.platform === 'tiktok' || state.platform === 'youtube') && (
                            <div className="flex items-center gap-2">
                                <Switch
                                    className="scale-90"
                                    checked={comment.isLikedByAuthor}
                                    onCheckedChange={(c) => updateComment(comment.id, { isLikedByAuthor: c })}
                                />
                                <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap uppercase tracking-wide">Liked by creator</span>
                            </div>
                        )}
                        <Button
                            variant="secondary"
                            size="sm"
                            className="h-8 text-xs font-medium ml-auto px-4 rounded-lg uppercase tracking-wider"
                            onClick={() => addComment(comment.id)}
                        >
                            Reply
                        </Button>
                    </div>
                </div>

                {/* Recursive Replies */}
                <div className={depth < 2 ? "pl-1" : ""}>
                    {comment.replies.map(reply => renderCommentEditor(reply, depth + 1))}
                </div>
            </div>
        );
    };

    return (
        <div className="editor-settings flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-sidebar-border p-3 shrink-0">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <Select value="" onValueChange={(val) => {
                        if (onTemplateLoad) {
                            const template = COMMENT_TEMPLATES[val as keyof typeof COMMENT_TEMPLATES];
                            if (template) onTemplateLoad(template);
                        }
                    }}>
                        <SelectTrigger className="h-10 w-full rounded-xl text-sm font-medium">
                            <SelectValue placeholder="Templates" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>Instagram</SelectLabel>
                                <SelectItem value="instagramHype">Travel Photo</SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                                <SelectLabel>TikTok</SelectLabel>
                                <SelectItem value="tiktokViral">Metro Sketch</SelectItem>
                                <SelectItem value="tiktokRecipe">Recipe Questions</SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                                <SelectLabel>X</SelectLabel>
                                <SelectItem value="twitterRatio">Design Feedback</SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                                <SelectLabel>YouTube</SelectLabel>
                                <SelectItem value="youtubeKnowledge">Coding Tutorial</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-1">
                    {onReset && (
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-xl text-muted-foreground"
                            onClick={onReset}
                            aria-label="Reset configuration"
                        >
                            <RotateCcw className="w-4 h-4" />
                        </Button>
                    )}
                    
                    {onRandomize && (
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-xl text-sky-600 hover:text-sky-700 hover:bg-sky-50 dark:hover:bg-sky-950/30"
                            onClick={onRandomize}
                            aria-label="Randomize content"
                        >
                            <Wand2 className="w-4 h-4" />
                        </Button>
                    )}

                    <Button
                        variant="outline"
                        size="icon"
                        className="h-10 w-10 rounded-xl text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                        onClick={() => setIsSmartFillOpen(true)}
                        aria-label="Open smart fill"
                    >
                        <Sparkles className="w-4 h-4 fill-amber-500/20" />
                    </Button>
                </div>
            </div>

            <SmartFillModal
                isOpen={isSmartFillOpen}
                onClose={() => setIsSmartFillOpen(false)}
                onSuccess={handleSmartFillSuccess}
                platform="comment_thread"
            />

            <div className="px-3 py-2.5 border-b border-sidebar-border shrink-0 flex items-center justify-center min-h-[56px]">
                <Tabs
                    value={state.platform}
                    onValueChange={(val) => handlePlatformChange(val as CommentPlatform)}
                    className="w-full"
                >
                    <TabsList className="grid h-10 w-full grid-cols-4">
                        <TabsTrigger value="instagram" aria-label="Instagram comments" title="Instagram" className="transition-colors">
                            <PlatformIcon platform="instagram" className="w-4 h-4" />
                        </TabsTrigger>
                        <TabsTrigger value="tiktok" aria-label="TikTok comments" title="TikTok" className="transition-colors">
                            <PlatformIcon platform="tiktok" className="w-4 h-4" />
                        </TabsTrigger>
                        <TabsTrigger value="twitter" aria-label="X replies" title="X" className="transition-colors">
                            <PlatformIcon platform="x" className="w-4 h-4" />
                        </TabsTrigger>
                        <TabsTrigger value="youtube" aria-label="YouTube comments" title="YouTube" className="transition-colors">
                            <PlatformIcon platform="youtube" className="size-5" />
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2 scrollbar-thin">
                <Accordion type="multiple" defaultValue={["people", "comments"]} className="space-y-2">

                    {/* PEOPLE SECTION */}
                    <AccordionItem value="people" className="border rounded-xl bg-card shadow-sm overflow-hidden">
                        <AccordionTrigger className="hover:no-underline px-3 py-3 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <Users className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-base font-semibold">People ({state.profiles.length})</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 space-y-4 px-3 pb-3">
                            {state.profiles.map((profile, index) => (
                                <div key={profile.id} className="bg-muted/30 p-3 rounded-lg border border-border">
                                    <div className="flex items-start gap-3">
                                        <div className="relative group">
                                            <Avatar className="w-10 h-10">
                                                <AvatarImage src={profile.avatar} className="object-cover" />
                                                <AvatarFallback>{profile.name[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="absolute inset-0 bg-black/40 flex opacity-0 hover:opacity-100 focus-within:opacity-100 items-center justify-center rounded-full cursor-pointer">
                                                <Upload className="w-4 h-4 text-white" />
                                                <Input
                                                    type="file"
                                                    aria-label="Upload profile picture"
                                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                                    accept="image/*"
                                                    onChange={(e) => handleAvatarUpload(e, profile.id)}
                                                />
                                            </div>
                                        </div>

                                        <div className="min-w-0 flex-1 space-y-3">
                                            <div className="grid gap-2">
                                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Display Name</Label>
                                                <Input
                                                    value={profile.name}
                                                    onChange={(e) => updateProfile(profile.id, { name: e.target.value })}
                                                    placeholder="Display Name"
                                                    className="h-10 text-sm font-medium bg-background border-zinc-200"
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Handle</Label>
                                                <div className="flex flex-wrap gap-2">
                                                    <Input
                                                        value={profile.handle}
                                                        onChange={(e) => updateProfile(profile.id, { handle: e.target.value })}
                                                        placeholder="Handle"
                                                        className="h-10 text-sm font-medium flex-[1_1_140px] bg-background border-zinc-200"
                                                    />
                                                    <div className="flex items-center gap-2 px-2 bg-background border border-zinc-200 rounded-lg h-10">
                                                        <Switch
                                                            aria-label="Verified profile"
                                                            checked={profile.verified}
                                                            onCheckedChange={(c) => updateProfile(profile.id, { verified: c })}
                                                        />
                                                        <span className="text-xs font-medium text-muted-foreground">Verified</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {!profile.isCreator && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                                onClick={() => removeProfile(profile.id)}
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                            <Button variant="outline" className="w-full h-10 text-xs font-medium uppercase tracking-wider" onClick={addProfile}>
                                <Plus className="w-4 h-4 mr-2" /> Add Person
                            </Button>
                        </AccordionContent>
                    </AccordionItem>

                    {/* COMMENTS SECTION */}
                    <AccordionItem value="comments" className="border rounded-xl bg-card shadow-sm overflow-hidden">
                        <AccordionTrigger className="hover:no-underline px-3 py-3 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <MessageCircle className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-base font-semibold">Comments</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 px-3 pb-3">
                            {state.comments.map(comment => renderCommentEditor(comment))}
                            <Button className="w-full mt-4 h-12 text-sm font-medium uppercase tracking-wider bg-[#1d2333] hover:bg-[#1d2333]/90 rounded-xl" onClick={() => addComment()}>
                                <Plus className="w-4 h-4 mr-2" /> Add New Comment
                            </Button>
                        </AccordionContent>
                    </AccordionItem>

                    {/* APPEARANCE SECTION */}
                    <AccordionItem value="appearance" className="border rounded-xl bg-card shadow-sm overflow-hidden">
                        <AccordionTrigger className="hover:no-underline px-3 py-3 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <Palette className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-base font-semibold">Appearance</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 space-y-4 px-3 pb-3">
                            <div className="flex items-center justify-between">
                                <Label>Dark Mode</Label>
                                <Switch
                                    checked={state.config.theme === 'dark'}
                                    onCheckedChange={(checked) => setConfig({ theme: checked ? 'dark' : 'light' })}
                                />
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </div>
    );
};
