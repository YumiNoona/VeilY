import React from 'react';
import { useSocialPostState, SocialPlatform, ThreadItem } from '@/hooks/useSocialPostState';
import { formatMetric } from '@/lib/utils';
import { SOCIAL_TEMPLATES } from '@/lib/templates/template_files/social';
import { v4 as uuidv4 } from 'uuid';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { NetworkTabs } from './NetworkTabs';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Upload, X, Wand2, ChevronDown, ChevronRight, RotateCcw, User, FileText, MessageCircle, BarChart2, Palette, Sparkles } from 'lucide-react';
import { SmartFillModal } from './modals/SmartFillModal';
import { ParsedChat } from '@/lib/parsers';

interface SocialPostSidebarProps {
    state: ReturnType<typeof useSocialPostState>['state'];
    setPlatform: ReturnType<typeof useSocialPostState>['setPlatform'];
    setAuthor: ReturnType<typeof useSocialPostState>['setAuthor'];
    setContent: ReturnType<typeof useSocialPostState>['setContent'];
    setMetrics: ReturnType<typeof useSocialPostState>['setMetrics'];
    setConfig: ReturnType<typeof useSocialPostState>['setConfig'];
    setThreadItems: ReturnType<typeof useSocialPostState>['setThreadItems'];
    loadTemplate: ReturnType<typeof useSocialPostState>['loadTemplate'];
    randomizeState: ReturnType<typeof useSocialPostState>['randomizeState'];
    handleResetState: ReturnType<typeof useSocialPostState>['handleResetState'];
}

export const SocialPostSidebar: React.FC<SocialPostSidebarProps> = ({
    state,
    setPlatform,
    setAuthor,
    setContent,
    setMetrics,
    setConfig,
    setThreadItems,
    loadTemplate,
    randomizeState,
    handleResetState
}) => {
    const [collapsedThreads, setCollapsedThreads] = React.useState<Record<string, boolean>>({});
    const [isSmartFillOpen, setIsSmartFillOpen] = React.useState(false);

    const handleSmartFillSuccess = (data: ParsedChat) => {
        if (data.participants && data.participants.length > 0) {
            const firstPerson = data.participants[0] as any;
            setAuthor({
                name: firstPerson.name,
                handle: firstPerson.handle || firstPerson.name.toLowerCase().replace(/\s+/g, ''),
                avatar: firstPerson.avatar || ''
            });
        }

        if (data.messages && data.messages.length > 0) {
            const firstMsg = data.messages[0];
            setContent({ text: firstMsg.text });

            // If there's more than one message, treat them as thread items
            if (data.messages.length > 1) {
                const threadItems: ThreadItem[] = data.messages.slice(1).map((msg, idx) => {
                    const author = (data.participants?.[idx + 1] || data.participants?.[0] || { name: 'User', handle: 'user', avatar: '' }) as any;
                    return {
                        id: msg.id,
                        parentId: idx === 0 ? null : data.messages[idx].id,
                        author: {
                            name: author.name,
                            handle: author.handle || author.name.toLowerCase().replace(/\s+/g, ''),
                            avatar: author.avatar || '',
                            verified: false
                        },
                        content: {
                            text: msg.text,
                            image: null,
                            date: new Date()
                        },
                        metrics: {
                            likes: Math.floor(Math.random() * 100).toString()
                        }
                    };
                });
                setThreadItems(threadItems);
            }
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'avatar' | 'image') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (field === 'avatar') {
                    setAuthor({ avatar: reader.result as string });
                } else {
                    setContent({ image: reader.result as string });
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleThreadImageUpload = (e: React.ChangeEvent<HTMLInputElement>, id: string, field: 'avatar' | 'image') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setThreadItems(prev => prev.map(item => {
                    if (item.id === id) {
                        if (field === 'avatar') {
                            return { ...item, author: { ...item.author, avatar: reader.result as string } };
                        } else {
                            return { ...item, content: { ...item.content, image: reader.result as string } };
                        }
                    }
                    return item;
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const addThreadItem = (type: 'comment' | 'reply' | 'continuation', parentId: string | null = null) => {
        const newItem: ThreadItem = {
            id: uuidv4(),
            parentId,
            author: type !== 'comment' ? {...state.author} : { name: 'Maya Chen', handle: 'mayachen', avatar: '/avatars/maya-chen.webp', verified: false },
            content: { text: '', image: null, date: new Date() },
            metrics: { likes: '0' },
            depth: type === 'reply' ? 1 : 0,
            isThreadContinuation: type === 'continuation'
        };
        setThreadItems(prev => [...prev, newItem]);
    };

    const removeThreadItem = (id: string) => {
        setThreadItems(prev => prev.filter(item => item.id !== id && item.parentId !== id));
    };

    const updateThreadItem = (id: string, updates: Partial<ThreadItem>) => {
        setThreadItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    };

    const toggleThreadCollapse = (id: string) => {
        setCollapsedThreads(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const collapseAllThreads = () => {
        const allIds = state.threadItems.reduce((acc, item) => ({ ...acc, [item.id]: true }), {});
        setCollapsedThreads(allIds);
    };

    const expandAllThreads = () => {
        setCollapsedThreads({});
    };

    return (
        <div className="editor-settings network-editor flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-sidebar-border p-3 shrink-0">
                <div className="flex items-center gap-1.5 min-w-0 flex-1 line-clamp-1">
                    <Select value="" onValueChange={(val) => {
                        const template = SOCIAL_TEMPLATES[val as keyof typeof SOCIAL_TEMPLATES];
                        if (template) loadTemplate(template);
                    }}>
                        <SelectTrigger className="h-10 w-full rounded-xl text-sm font-medium">
                            <SelectValue placeholder="Templates" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel>X</SelectLabel>
                                <SelectItem value="viralTweet">Product Note</SelectItem>
                                <SelectItem value="techNewsX">Local News</SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                                <SelectLabel>Instagram</SelectLabel>
                                <SelectItem value="instagramAesthetic">Sunday Breakfast</SelectItem>
                                <SelectItem value="instagramBrand">Studio Launch</SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                                <SelectLabel>LinkedIn</SelectLabel>
                                <SelectItem value="linkedinHired">New Role</SelectItem>
                                <SelectItem value="linkedinAdvice">Operations Note</SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                                <SelectLabel>Other</SelectLabel>
                                <SelectItem value="redditAITA">Flatmate Question</SelectItem>
                                <SelectItem value="redditTheory">Film Detail</SelectItem>
                                <SelectItem value="facebookMarketplace">Local Sale</SelectItem>
                            </SelectGroup>
                            <SelectGroup>
                                <SelectLabel>X Spaces</SelectLabel>
                                <SelectItem value="xSpace">Community Audio</SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="icon"
                        className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        onClick={handleResetState}
                        aria-label="Reset configuration"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </Button>
                    {randomizeState && (
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 rounded-xl text-sky-600 hover:text-sky-700 hover:bg-sky-50 dark:hover:bg-sky-950/30"
                            onClick={randomizeState}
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
                platform="social_post"
            />
            <NetworkTabs value={state.platform} onChange={setPlatform}
                items={['twitter','instagram','linkedin','facebook','reddit']}/>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2 scrollbar-thin">
                <Accordion type="multiple" defaultValue={["author", "content"]} className="space-y-2">

                    {/* AUTHOR SECTION */}
                    <AccordionItem value="author" className="border rounded-xl bg-card shadow-sm overflow-hidden">
                        <AccordionTrigger className="hover:no-underline px-3 py-3 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <User className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-base font-semibold">Author</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-2 px-3 pb-3">
                            <div className="grid gap-2 mt-1">
                                <Label className="text-xs font-medium text-muted-foreground normal-case tracking-normal">Display Name</Label>
                                <Input
                                    aria-label="Display name" value={state.author.name}
                                    onChange={(e) => setAuthor({ name: e.target.value })}
                                    className="h-10 text-sm font-medium bg-background border-zinc-200"
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-xs font-medium text-muted-foreground normal-case tracking-normal">{state.platform === 'reddit' ? 'Subreddit' : 'Handle'}</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-muted-foreground font-medium">{state.platform === 'reddit' ? 'r/' : '@'}</span>
                                    <Input
                                        className="pl-8 h-10 text-sm font-medium bg-background border-zinc-200"
                                        aria-label="Handle" value={state.author.handle}
                                        onChange={(e) => setAuthor({ handle: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <Label htmlFor="author-verified">Verified</Label>
                                <Switch
                                    id="author-verified" checked={state.author.verified}
                                    onCheckedChange={(checked) => setAuthor({ verified: checked })}
                                />
                            </div>

                            <label className="upload-avatar">
                                <img src={state.author.avatar || undefined} alt="" className="size-9 rounded-full object-cover"/>
                                <Upload size={16}/> Change photo
                                <input type="file" accept="image/*" aria-label="Upload profile picture" className="absolute inset-0 w-full cursor-pointer opacity-0" onChange={e=>handleImageUpload(e,'avatar')}/>
                            </label>
                        </AccordionContent>
                    </AccordionItem>

                    {/* CONTENT SECTION */}
                    <AccordionItem value="content" className="border rounded-xl bg-card shadow-sm overflow-hidden">
                        <AccordionTrigger className="hover:no-underline px-3 py-3 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <FileText className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-base font-semibold">Post</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-2 px-3 pb-3">
                            <div className="grid gap-2 mt-1">
                                <Label className="text-xs font-medium text-muted-foreground normal-case tracking-normal">Caption</Label>
                                <Textarea
                                    className="min-h-[120px] text-sm bg-background border-zinc-200 leading-relaxed"
                                    aria-label="Caption" value={state.content.text}
                                    onChange={(e) => setContent({ text: e.target.value })}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label className="text-xs font-medium text-muted-foreground normal-case tracking-normal">Image</Label>
                                <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:bg-muted/50 transition-colors cursor-pointer relative">
                                    {state.content.image ? (
                                        <div className="relative">
                                            <img src={state.content.image} alt="Content" className="max-h-40 mx-auto rounded-md" />
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                aria-label="Remove post image"
                                                className="absolute top-1 right-1 w-8 h-8 rounded-full"
                                                onClick={() => setContent({ image: null })}
                                            >
                                                <X className="w-3 h-3" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-muted-foreground text-sm">
                                            <Upload className="w-6 h-6 mb-2" />
                                            <span>Choose image</span>
                                            <Input
                                                type="file"
                                                accept="image/*"
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                                onChange={(e) => handleImageUpload(e, 'image')}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                    {/* THREADS / COMMENTS SECTION */}
                    <AccordionItem value="threads" className="border rounded-xl bg-card shadow-sm overflow-hidden">
                        <AccordionTrigger className="hover:no-underline px-3 py-3 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <MessageCircle className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-base font-semibold">Comments & replies</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-2 px-3 pb-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                <div className="flex gap-2 flex-wrap">
                                    <Button size="sm" variant="outline" className="text-xs h-8" onClick={() => addThreadItem('comment')}>+ Comment</Button>
                                    {state.platform === 'twitter' && (
                                        <Button size="sm" variant="outline" className="text-xs h-8" onClick={() => addThreadItem('continuation')}>+ Continuation</Button>
                                    )}
                                </div>
                                
                                {state.threadItems.length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                        <Button size="sm" variant="ghost" className="h-8 text-xs px-2" onClick={expandAllThreads}>Expand</Button>
                                        <Button size="sm" variant="secondary" className="h-8 text-xs px-2" onClick={collapseAllThreads}>Collapse</Button>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-3">
                                {state.threadItems.map((item) => {
                                    const isCollapsed = collapsedThreads[item.id];
                                    return (
                                    <Card key={item.id} className="p-3 bg-muted/30 relative" data-reply={!!item.parentId}>
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 z-10"
                                            aria-label="Remove comment" onClick={() => removeThreadItem(item.id)}
                                        >
                                            <X className="h-3 w-3"/>
                                        </Button>
                                        
                                        <button type="button" aria-expanded={!isCollapsed}
                                            className="mb-3 pr-6 flex items-center cursor-pointer select-none"
                                            onClick={() => toggleThreadCollapse(item.id)}
                                        >
                                            {isCollapsed ? <ChevronRight className="w-4 h-4 mr-1 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 mr-1 text-muted-foreground" />}
                                            <span className="text-xs font-medium normal-case tracking-normal text-muted-foreground mr-2">
                                                {item.isThreadContinuation ? 'Continuation' : (item.parentId ? 'Reply' : 'Comment')}
                                            </span>
                                            {isCollapsed && (
                                                <span className="text-xs font-medium text-muted-foreground truncate max-w-[120px]">
                                                    {item.author.name}
                                                </span>
                                            )}
                                        </button>

                                        {!isCollapsed && (
                                            <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                                                <div className="flex gap-2">
                                                    <div className="relative w-8 h-8 rounded-full overflow-hidden bg-muted shrink-0">
                                                        {item.author.avatar ? (
                                                            <img src={item.author.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">img</div>
                                                        )}
                                                        <Input
                                                            type="file"
                                                            accept="image/*"
                                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                                            onChange={(e) => handleThreadImageUpload(e, item.id, 'avatar')}
                                                        />
                                                    </div>
                                                    <div className="min-w-0 flex-1 space-y-2">
                                                        <div className="grid grid-cols-2 gap-2 thread-fields">
                                                            <Input 
                                                                className="h-8 text-xs placeholder:text-muted-foreground" 
                                                                placeholder="Name"
                                                                value={item.author.name}
                                                                onChange={(e) => updateThreadItem(item.id, { author: { ...item.author, name: e.target.value } })}
                                                            />
                                                            <Input 
                                                                className="h-8 text-xs placeholder:text-muted-foreground" 
                                                                placeholder="Handle"
                                                                value={item.author.handle}
                                                                onChange={(e) => updateThreadItem(item.id, { author: { ...item.author, handle: e.target.value } })}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <Textarea 
                                                    aria-label="Comment text" className="min-h-[76px] text-sm resize-y"
                                                    placeholder="Comment text..."
                                                    value={item.content.text}
                                                    onChange={(e) => updateThreadItem(item.id, { content: { ...item.content, text: e.target.value } })}
                                                />
                                                <div className="flex items-center gap-2">
                                                    <Label className="text-xs whitespace-nowrap">{state.platform==='reddit'?'Votes':'Likes'}</Label>
                                                    <Input 
                                                        aria-label="Comment likes" className="h-8 text-sm w-20"
                                                        value={item.metrics.likes}
                                                        onChange={(e) => updateThreadItem(item.id, { metrics: { ...item.metrics, likes: e.target.value } })}
                                                    />
                                                    {!item.parentId && <Button className="ml-auto" variant="outline" size="sm" onClick={()=>addThreadItem('reply', item.id)}>Reply</Button>}
                                                </div>
                                            </div>
                                        )}
                                    </Card>
                                )})}
                                {state.threadItems.length === 0 && (
                                    <div className="text-center p-4 border border-dashed rounded-lg text-sm text-muted-foreground">
                                        No comments or threads yet.
                                    </div>
                                )}
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                    {/* METRICS SECTION */}
                    <AccordionItem value="metrics" className="border rounded-xl bg-card shadow-sm overflow-hidden">
                        <AccordionTrigger className="hover:no-underline px-3 py-3 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <BarChart2 className="w-3.5 h-3.5 text-primary" />
                                </div>
                                <span className="text-base font-semibold">Post Metrics</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-2 px-3 pb-3">
                            <div className="grid grid-cols-2 gap-4 mt-1">
                                <div className="grid gap-2">
                                    <Label className="text-xs font-medium text-muted-foreground normal-case tracking-normal">{state.platform==='reddit'?'Upvotes':'Likes'}</Label>
                                    <Input
                                        className="h-10 text-sm font-medium bg-background border-zinc-200"
                                        value={state.metrics.likes}
                                        onChange={(e) => setMetrics({ likes: e.target.value })}
                                        onBlur={(e) => setMetrics({ likes: formatMetric(e.target.value) })}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label className="text-xs font-medium text-muted-foreground normal-case tracking-normal">Comments</Label>
                                    <Input
                                        className="h-10 text-sm font-medium bg-background border-zinc-200"
                                        value={state.metrics.comments}
                                        onChange={(e) => setMetrics({ comments: e.target.value })}
                                        onBlur={(e) => setMetrics({ comments: formatMetric(e.target.value) })}
                                    />
                                </div>
                                {(state.platform === 'twitter' || state.platform === 'linkedin') && (
                                    <div className="grid gap-2">
                                        <Label className="text-xs font-medium text-muted-foreground normal-case tracking-normal">Reposts</Label>
                                        <Input
                                            className="h-10 text-sm font-medium bg-background border-zinc-200"
                                            value={state.metrics.reposts}
                                            onChange={(e) => setMetrics({ reposts: e.target.value })}
                                            onBlur={(e) => setMetrics({ reposts: formatMetric(e.target.value) })}
                                        />
                                    </div>
                                )}
                                {state.platform === 'twitter' && (
                                    <div className="grid gap-2">
                                        <Label className="text-xs font-medium text-muted-foreground normal-case tracking-normal">Views</Label>
                                        <Input
                                            className="h-10 text-sm font-medium bg-background border-zinc-200"
                                            value={state.metrics.views}
                                            onChange={(e) => setMetrics({ views: e.target.value })}
                                            onBlur={(e) => setMetrics({ views: formatMetric(e.target.value) })}
                                        />
                                    </div>
                                )}
                            </div>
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
                        <AccordionContent className="space-y-4 pt-2 px-3 pb-3">
                            <div className="flex items-center justify-between">
                                <Label>Dark Mode</Label>
                                <Switch
                                    aria-label="Dark mode" checked={state.config.theme === 'dark'}
                                    onCheckedChange={(checked) => setConfig({ theme: checked ? 'dark' : 'light' })}
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label>Transparent Background</Label>
                                <Switch
                                    checked={state.config.transparentBackground}
                                    onCheckedChange={(checked) => setConfig({ transparentBackground: checked })}
                                />
                            </div>
                        </AccordionContent>
                    </AccordionItem>

                </Accordion>
            </div>
        </div>
    );
};
