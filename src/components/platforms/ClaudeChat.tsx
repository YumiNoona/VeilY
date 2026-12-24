import { Message, Person, AppearanceSettings, DeviceView } from "@/types/chat";
import { cn } from "@/lib/utils";
import { Mic, Pencil, Plus, Copy, ThumbsUp, ThumbsDown, RotateCw, ArrowUp, Settings, PanelLeft, FolderKanban, Search, Code2, MessageCircle, Star, ChevronDown, Sparkles } from "lucide-react";
import { EditableText } from "@/components/ui/EditableText";
import { AILogo, ModelLabel } from './AIIdentity';

interface ChatProps {
    messages: Message[];
    people: Person[];
    activePerson: Person | null;
    appearance: AppearanceSettings;
    deviceView?: DeviceView;
    aiModel?: string;
    onAiModelChange?: (value: string) => void;
    onUpdateMessage?: (id: string, text: string) => void;
    onUpdatePerson?: (person: Person) => void;
}

export function ClaudeChat({ messages, appearance, aiModel, onAiModelChange, deviceView = 'mobile', onUpdateMessage }: ChatProps) {
    const bgColor = appearance.darkMode ? 'bg-[#141414]' : 'bg-[#fbfbfa]';
    const headerBg = appearance.darkMode ? 'bg-[#141414]' : 'bg-[#fbfbfa]';
    const textColor = appearance.darkMode ? 'text-[#e0d6cc]' : 'text-stone-900';
    const userBubble = appearance.darkMode ? 'bg-[#3a322e]' : 'bg-[#F0F0EB]';
    const userText = appearance.darkMode ? 'text-[#e0d6cc]' : 'text-[#2D2D2D]';
    const inputBg = appearance.darkMode ? 'bg-[#2a2420] border-[#3a322e]' : 'bg-white border-[#E5E5E5]';
    const isDesktop = deviceView === 'desktop';

    const title = messages.find(message => message.isOwn)?.text.trim().split(/[.?!\n]/)[0].slice(0,60) || 'New chat';
    const model = <ModelLabel provider="claude" model={aiModel} change={onAiModelChange} dark={appearance.darkMode} compact={isDesktop}/>;

    const formatMessageText = (text: string) => text.split('\n').map((line, lineIndex) => (
        <span key={lineIndex} className="block min-h-[1.5em]">
            {line.split(/(\*\*.*?\*\*)/g).map((part, partIndex) => (
                part.startsWith('**') && part.endsWith('**')
                    ? <strong key={partIndex}>{part.slice(2, -2)}</strong>
                    : part
            ))}
        </span>
    ));



    return (
        <div className={cn("flex h-full font-[Inter,sans-serif]", appearance.transparentBackground ? 'bg-transparent' : bgColor, textColor)}>
            {isDesktop && (
                <aside className={cn("flex w-[232px] shrink-0 flex-col border-r p-2.5", appearance.darkMode ? "border-white/10 bg-[#0f0f0f]" : "border-[#e8e5df] bg-[#f5f3ee]")}>
                    <div className="mb-4 px-2 py-1 font-serif text-[23px] font-semibold flex items-center gap-2">
                        <AILogo provider="claude" size={23}/>Claude<PanelLeft className="ml-auto opacity-60" size={18}/>
                    </div>
                    <ClaudeNav icon={Plus} label="New chat"/>
                    <ClaudeNav icon={Search} label="Search"/>
                    <div className="h-4"/>
                    <ClaudeNav icon={MessageCircle} label="Chats"/>
                    <ClaudeNav icon={FolderKanban} label="Projects"/>
                    <ClaudeNav icon={Sparkles} label="Artifacts"/>
                    <ClaudeNav icon={Code2} label="Code"/>
                    <p className="mt-7 px-2 mb-2 text-xs opacity-60">Recents</p>
                    <div className="rounded-lg bg-current/10 p-2 text-sm truncate first-letter:uppercase">{title}</div>
                    <div className="mt-auto flex items-center gap-3 px-2 py-2 text-sm">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-700 text-white">Y</div>
                        You<Settings className="ml-auto opacity-60" size={17}/>
                    </div>
                </aside>
            )}
            <section className="flex min-w-0 flex-1 flex-col">
            <header className={cn("px-5 py-3 flex items-center gap-2 justify-between", headerBg)}>
                {isDesktop ? <>
                    <span className="truncate text-[15px] font-medium first-letter:uppercase">{title}</span>
                    <ChevronDown size={15} className="shrink-0 opacity-60"/>
                    <Star className="ml-auto shrink-0 opacity-60" size={18}/>
                    <span className="rounded-lg border border-current/20 px-3 py-1 text-sm">Share</span>
                </> : <><PanelLeft size={20}/>{model}<Pencil size={18}/></>}
            </header>

            {/* Messages */}
            <div data-chat-scroll className="flex-1 overflow-y-auto scrollbar-none">
              <div className="mx-auto max-w-[700px] space-y-6 px-5 py-5">
                {messages.map((message) => {
                    const isUser = message.isOwn;

                    return (
                        <div key={message.id} className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}>
                            {/* Assistant Layout */}
                            {!isUser && (
                                <div className="space-y-1.5 max-w-[95%]">
                                    <div data-chat-message data-reaction={message.reaction || undefined} className="claude-answer text-[17px] leading-[1.65]">
                                        <EditableText
                                            value={message.text}
                                            displayValue={formatMessageText(message.text)}
                                            onSave={(newText) => onUpdateMessage?.(message.id, newText)}
                                            multiline
                                            className="block w-full"
                                        />
                                    </div>
                                    <div className="mt-2 flex gap-4 opacity-60"><Copy size={16}/><ThumbsUp size={16}/><ThumbsDown size={16}/><RotateCw size={16}/></div>
                                </div>
                            )}

                            {/* User Layout */}
                            {isUser && (
                                <div data-chat-message data-reaction={message.reaction || undefined} className={cn("max-w-[85%] px-5 py-3 rounded-[24px] text-[16px] leading-[1.6]", userBubble, userText)}>
                                    <EditableText
                                        value={message.text}
                                        displayValue={formatMessageText(message.text)}
                                        onSave={(newText) => onUpdateMessage?.(message.id, newText)}
                                        multiline
                                        className="block w-full"
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
              </div>
            </div>

            <div className="mx-auto w-full max-w-[700px] px-5 pb-4 pt-2">
                <div className={cn("rounded-[22px] border shadow-sm px-4 py-3", inputBg)}>
                    {isDesktop && <div className="mb-4 opacity-55">Reply to Claude…</div>}
                    <div className="flex items-center gap-3">
                        <Plus size={21}/>
                        <div className="flex flex-1 min-w-0 justify-end">
                            {isDesktop ? model : <span className="mr-auto opacity-60">Reply to Claude…</span>}
                        </div>
                        <Mic size={19}/>
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#D97757] text-white"><ArrowUp size={19}/></span>
                    </div>
                </div>
                {isDesktop && <p className="mt-2 text-center text-xs opacity-60">Claude is AI and can make mistakes. Please double-check responses.</p>}
            </div>
            </section>
        </div>
    );
}

function ClaudeNav({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
    return <div className="flex h-9 items-center gap-3 px-2 text-sm"><Icon size={17}/>{label}</div>;
}
