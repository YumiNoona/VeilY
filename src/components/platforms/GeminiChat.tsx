import { Message, Person, AppearanceSettings, DeviceView } from "@/types/chat";
import { cn } from "@/lib/utils";
import { AlignJustify, SlidersHorizontal, AudioLines, Sparkles, ThumbsUp, ThumbsDown, Share2, Copy, MoreVertical, Mic, Camera, ArrowUp, Plus, Gem, History, Settings } from "lucide-react";
import { AILogo, ModelLabel } from './AIIdentity';
import { EditableText } from "@/components/ui/EditableText";

interface ChatProps {
    messages: Message[];
    people: Person[];
    activePerson: Person | null;
    appearance: AppearanceSettings;
    deviceView?: DeviceView;
    aiModel?: string;
    onAiModelChange?: (value: string) => void;
    onUpdateMessage?: (id: string, text: string) => void;
}

export function GeminiChat({ messages, appearance, aiModel, onAiModelChange, deviceView = 'mobile', onUpdateMessage }: ChatProps) {
    const bgColor = appearance.darkMode ? 'bg-[#131314]' : 'bg-white';
    const headerBg = appearance.darkMode ? 'bg-[#131314]' : 'bg-white';
    const textColor = appearance.darkMode ? 'text-[#e0e0e0]' : 'text-[#2D2D2D]';
    const userBubble = appearance.darkMode ? 'bg-[#3a3a5c]' : 'bg-[#F1F3F4]';
    const userText = appearance.darkMode ? 'text-[#e0e0e0]' : 'text-[#2D2D2D]';
    const inputBg = appearance.darkMode ? 'bg-[#2a2a4a] border-[#3a3a5c]' : 'bg-white border-gray-200';
    const iconColor = appearance.darkMode ? 'text-[#b0b0b0]' : 'text-[#2D2D2D]';
    const isDesktop = deviceView === 'desktop';



    // Helper to format text with bold and bullets (reuse from ChatGPT)
    const formatMessageText = (text: string) => {
        const parts = text.split(/(```[\s\S]*?```)/g);

        return parts.map((part, index) => {
            if (part.startsWith('```') && part.endsWith('```')) {
                const content = part.slice(3, -3).trim();
                return (
                    <div key={index} className="my-3 rounded-xl overflow-hidden bg-[#0d0d0d] text-white border border-gray-800">
                        <div className="bg-[#2f2f2f] px-4 py-2 flex items-center justify-between">
                            <span className="text-xs text-gray-400 font-medium">Code</span>
                            <div className="flex items-center gap-1 text-xs text-gray-400 cursor-pointer hover:text-white transition-colors">
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy code</span>
                            </div>
                        </div>
                        <div className="p-4 overflow-x-auto font-mono text-[14px] leading-relaxed">
                            {content.split('\n').map((line, i) => (
                                <div key={i}>{line || '\u00A0'}</div>
                            ))}
                        </div>
                    </div>
                );
            }

            const lines = part.split('\n');
            return (
                <div key={index}>
                    {lines.map((line, lineIndex) => {
                        if (line.trim().startsWith('- ')) {
                            const bulletContent = line.trim().substring(2);
                            return (
                                <div key={lineIndex} className="flex gap-2 ml-1 mb-1">
                                    <span className="text-gray-900 mt-1.5">•</span>
                                    <span>{parseBold(bulletContent)}</span>
                                </div>
                            );
                        }
                        return (
                            <div key={lineIndex} className={cn("min-h-[24px]", lineIndex < lines.length - 1 && "mb-1")}>
                                {parseBold(line)}
                            </div>
                        );
                    })}
                </div>
            );
        });
    };

    const parseBold = (text: string) => {
        const parts = text.split(/(\*\*.*?\*\*)/g);
        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>;
            }
            return part;
        });
    };

    return (
        <div className={cn("flex h-full font-sans", appearance.transparentBackground ? 'bg-transparent' : bgColor, textColor)}>
            {isDesktop && (
                <aside className={cn("flex w-[220px] shrink-0 flex-col p-3", appearance.darkMode ? "bg-[#1e1f20]" : "bg-[#f0f4f9]")}>
                    <div className="mb-4 flex items-center gap-2 px-2 py-1 text-base font-semibold"><AILogo provider="gemini"/> Gemini</div>
                    <span data-mock-control className={cn("mb-3 flex h-10 items-center gap-2 rounded-2xl px-3 text-xs font-medium", appearance.darkMode ? "bg-[#282a2c]" : "bg-[#dde3ea]")}><Plus className="h-4 w-4" /> New chat</span>
                    <span data-mock-control className="flex h-9 items-center gap-2 rounded-lg px-2 text-xs"><Gem className="h-4 w-4" /> Explore Gems</span>
                    <span data-mock-control className="flex h-9 items-center gap-2 rounded-lg px-2 text-xs"><History className="h-4 w-4" /> Activity</span>
                    <p className="mb-1 mt-4 px-2 text-[10px] font-semibold uppercase text-muted-foreground">Recent</p>
                    {[messages.find(m => m.isOwn)?.text || 'New chat', 'Packing a carry-on for Goa', 'Scan old family photos'].map((item, index) => <div key={index} className={cn("truncate rounded-lg px-2 py-2 text-xs", index === 0 && (appearance.darkMode ? "bg-white/5" : "bg-white/70"))}>{item}</div>)}
                    <div className="mt-auto flex items-center gap-2 px-2 py-2 text-xs"><Settings className="h-4 w-4" /> Settings and help</div>
                </aside>
            )}
            <section className="flex min-w-0 flex-1 flex-col">
            {/* Header */}
            <header className={cn("px-4 py-2 flex items-center justify-between sticky top-0 z-10 border-b", headerBg, appearance.darkMode ? "border-[#3a3a5c]" : "border-gray-100")}>
                <div className="w-8 flex items-center justify-center">
                    <AlignJustify className={cn("w-6 h-6 stroke-[1.5]", iconColor)} />
                </div>
                <ModelLabel provider="gemini" model={aiModel} change={onAiModelChange} dark={appearance.darkMode}/>
                <div className="w-10 h-10 rounded-full bg-[#8E5CF7] flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity">
                    <Sparkles className="w-5 h-5 text-white" />
                </div>
            </header>

            {/* Messages */}
            <div data-chat-scroll className="flex-1 overflow-y-auto scrollbar-none">
              <div className="mx-auto max-w-[780px] space-y-6 px-5 py-5">
                {messages.map((message) => {
                    const isUser = message.isOwn;

                    return (
                        <div key={message.id} className={cn("flex w-full flex-col", isUser ? "items-end" : "items-start")}>
                            {/* AI Layout */}
                            {!isUser && (
                                <div className="max-w-[100%] pr-2">
                                    <div className="flex gap-3">
                                        <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-1">
                                            <AILogo provider="gemini" size={22}/>
                                        </div>
                                        <div className="flex-1">
                                            <div data-chat-message data-reaction={message.reaction || undefined} className="text-[16px] leading-[1.6]">
                                                <EditableText value={message.text} displayValue={formatMessageText(message.text)} onSave={(text) => onUpdateMessage?.(message.id, text)} multiline className="block w-full" />
                                            </div>

                                            {/* Action Buttons Row */}
                                            <div className="flex items-center gap-2 mt-2 text-gray-500">
                                                <span data-mock-control className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                                                    <ThumbsUp className="w-[18px] h-[18px] stroke-[1.5]" />
                                                </span>
                                                <span data-mock-control className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                                                    <ThumbsDown className="w-[18px] h-[18px] stroke-[1.5]" />
                                                </span>
                                                <span data-mock-control className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                                                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor">
                                                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h2v-2h-2v2zm0-4h2V7h-2v6z" />
                                                    </svg>
                                                </span>
                                                <span data-mock-control className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                                                    <Share2 className="w-[18px] h-[18px] stroke-[1.5]" />
                                                </span>
                                                <span data-mock-control className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                                                    <Copy className="w-[18px] h-[18px] stroke-[1.5]" />
                                                </span>
                                                <span data-mock-control className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
                                                    <MoreVertical className="w-[18px] h-[18px] stroke-[1.5]" />
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* User Layout */}
                            {isUser && (
                                <div data-chat-message data-reaction={message.reaction || undefined} className={cn("max-w-[85%] px-4 py-3 rounded-[20px] text-[16px] leading-[1.5]", userBubble, userText)}>
                                    <EditableText value={message.text} onSave={(text) => onUpdateMessage?.(message.id, text)} multiline className="block" />
                                </div>
                            )}
                        </div>
                    );
                })}
              </div>
            </div>

            {/* Input Area */}
            <div className="mx-auto w-full max-w-[820px] px-4 pb-5 pt-2">
                <div className={cn("rounded-[28px] px-5 py-4 shadow-sm border", inputBg)}>
                    <div className="mb-5 text-base opacity-60">Ask Gemini</div>
                    <div className="flex items-center gap-4 text-sm">
                        <Plus size={22}/><span className="flex items-center gap-2"><SlidersHorizontal size={18}/>Tools</span>
                        <Mic className="ml-auto" size={20}/><AudioLines size={22}/>
                    </div>
                </div>
            </div>
            </section>
        </div>
    );
}
