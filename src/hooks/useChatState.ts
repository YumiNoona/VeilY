import { AI_PROVIDER_CONFIG, isAIPlatform } from '@/lib/ai-models';
import { useEditorDraft } from "./useEditorDraft";
import { useCallback } from "react";
import { ChatState, Message, Person, Platform, ChatType, AppearanceSettings } from "@/types/chat";
import { ParsedChat } from "@/lib/parsers";
import { getAvatarUrl } from '@/lib/avatar-utils';
import { toast } from "sonner";
import { aiScenarios, pickScenario } from './scenarios';
import { globalScenarios, indianScenarios } from './scenarios-natural';

const MINUTE = 60_000;
// Templates use me/p1/ai. Normalize them to the IDs used by the editor and imports.
const editorId = (id: string) => id === 'me' ? 'friend' : id === 'p1' || id === 'ai' ? 'user' : id;

const ensureParticipants = (people: Person[]) => {
    const ids = new Set(people.map(person => person.id));
    return [...people, ...initialPeople.filter(person => !ids.has(person.id))];
};

const getConversationTimestamp = (index: number, total: number, now = Date.now()): Date => {
    const remaining = total - index;
    return new Date(now - (Math.floor(remaining / 4) * 3 * MINUTE + remaining * 41000));
};

const initialMessages: Message[] = [
    { id: '1', text: "Kal wali call ki recording mili?", senderId: 'user', timestamp: getConversationTimestamp(0, 6), isOwn: false },
    { id: '2', text: "haan Drive pe hai. 18 min se dekhna, usse pehle screen blank hai", senderId: 'friend', timestamp: getConversationTimestamp(1, 6), isOwn: true },
    { id: '3', text: "achha isliye 😂", senderId: 'user', timestamp: getConversationTimestamp(2, 6), isOwn: false },
    { id: '4', text: "slide 9 pe kaunsa number bola tha unhone?", senderId: 'friend', timestamp: getConversationTimestamp(3, 6), isOwn: true },
    { id: '5', text: "42. maine abhi change kar diya", senderId: 'user', timestamp: getConversationTimestamp(4, 6), isOwn: false },
    { id: '6', text: "mil gaya, thanks", senderId: 'friend', timestamp: getConversationTimestamp(5, 6), isOwn: true },
];

const initialPeople: Person[] = [
    { id: 'friend', name: 'You', isOnline: true },
    { id: 'user', name: 'Rohan Mehta', isOnline: true, avatar: getAvatarUrl('Rohan Mehta') },
];

const initialAppearance: AppearanceSettings = {
    darkMode: false,
    showTimestamps: true,
    showStatus: true,
    use24HourFormat: false,
    showDeviceStatusBar: true,
    showDeviceFrame: false,
    statusBarTime: '9:41',
    batteryLevel: 100,
    statusText: 'last seen today at 12:00 PM',
    transparentBackground: false,
    isTyping: false,
    chatStyle: 'mixed',
};

const initialChatState: ChatState = {
    platform: 'whatsapp',
    chatType: 'direct',
    people: initialPeople,
    messages: initialMessages,
    appearance: initialAppearance,
    aiModel: 'Claude Opus 5',
};

export const useChatState = (storageKey: string = 'chatState', fallbackState: ChatState = initialChatState) => {
    const [chatState, setChatState, studio] = useEditorDraft<ChatState>(storageKey, fallbackState);



    const handlePlatformChange = useCallback((platform: Platform) => {
        setChatState(prev => {
            if (prev.platform === platform) return prev;
            if (!isAIPlatform(platform)) return { ...prev, platform };
            const modelLabels = { ...prev.modelLabels, [prev.platform]: prev.aiModel };
            return { ...prev, platform, modelLabels, aiModel: modelLabels[platform] ?? AI_PROVIDER_CONFIG[platform].label };
        });
    }, [setChatState]);

    const handleChatTypeChange = useCallback((chatType: ChatType) => {
        setChatState(prev => ({ ...prev, chatType }));
    }, [setChatState]);

    const handleAddMessage = useCallback((text: string, isOwn: boolean, image?: string, isVoiceNote?: boolean, voiceDuration?: string, senderId = 'user') => {
        const newMessage: Message = {
            id: crypto.randomUUID(),
            text,
            senderId: isOwn ? 'friend' : senderId,
            timestamp: new Date(),
            isOwn,
            image,
            isVoiceNote,
            voiceDuration,
        };
        setChatState(prev => ({ ...prev, messages: [...prev.messages, newMessage] }));
    }, [setChatState]);

    const handleRemoveMessage = useCallback((id: string) => {
        setChatState(prev => ({ ...prev, messages: prev.messages.filter(m => m.id !== id) }));
    }, [setChatState]);

    const handleUpdatePerson = useCallback((updatedPerson: Person) => {
        setChatState(prev => ({
            ...prev,
            people: prev.people.map(person => {
                if (person.id !== updatedPerson.id) return person;

                const nameChanged = person.name !== updatedPerson.name;
                const usedGeneratedAvatar = !person.avatar || person.avatar === getAvatarUrl(person.name);
                return {
                    ...updatedPerson,
                    avatar: nameChanged && usedGeneratedAvatar
                        ? getAvatarUrl(updatedPerson.name)
                        : updatedPerson.avatar,
                };
            }),
        }));
    }, [setChatState]);

    const handleAddPerson = useCallback(() => {
        setChatState(prev => {
            const newPerson: Person = {
                id: crypto.randomUUID(),
                name: `Person ${prev.people.length + 1}`, // Use prev.people.length
                isOnline: true,
                avatar: undefined
            };
            return { ...prev, people: [...prev.people, newPerson] };
        });
    }, [setChatState]);

    const handleRemovePerson = useCallback((id: string) => {
        setChatState(prev => {
            // Correct logic: Check if we have more than 2 people BEFORE removing
            if (prev.people.length <= 2) {
                toast.error("Cannot remove more people. At least two people are required.");
                return prev;
            }
            const remaining = prev.people.filter(p => p.id !== id);
            const replacement = remaining.find(p => p.id !== 'friend')!;
            return {
                ...prev,
                people: remaining.map(p => id === 'user' && p === replacement ? { ...p, id: 'user' } : p),
                messages: prev.messages.map(m => m.senderId === id || (id === 'user' && m.senderId === replacement.id)
                    ? { ...m, senderId: 'user' } : m),
            };
        });
    }, [setChatState]);

    const handleUpdateMessage = useCallback((id: string, newText: string, newTimestamp?: Date, newImage?: string, isOwn?: boolean, isVoiceNote?: boolean, voiceDuration?: string) => {
        setChatState(prev => ({
            ...prev,
            messages: prev.messages.map(m => m.id === id ? {
                ...m,
                text: newText,
                ...(newTimestamp && { timestamp: newTimestamp }),
                ...(newImage !== undefined && { image: newImage }),
                ...(isOwn !== undefined && isOwn !== m.isOwn && { isOwn, senderId: isOwn ? 'friend' : 'user' }),
                ...(isVoiceNote !== undefined && { isVoiceNote }),
                ...(voiceDuration !== undefined && { voiceDuration }),
            } : m),
        }));
    }, [setChatState]);

    const handleAppearanceChange = useCallback((appearance: AppearanceSettings) => {
        setChatState(prev => ({ ...prev, appearance }));
    }, [setChatState]);

    const handleAiModelChange = useCallback((aiModel: string) => {
        setChatState(prev => ({ ...prev, aiModel }));
    }, [setChatState]);

    const handleReorderMessages = useCallback((newMessages: Message[]) => {
        setChatState(prev => ({ ...prev, messages: newMessages }));
    }, [setChatState]);

    const globalReplaceSenderName = useCallback((oldName: string, newName: string) => {
        setChatState(prev => ({
            ...prev,
            people: prev.people.map(p => p.name === oldName ? { ...p, name: newName } : p)
        }));
    }, [setChatState]);

    const handleResetState = useCallback(() => {
        setChatState(fallbackState);
        toast.success("Chat state reset to defaults.");
    }, [setChatState, fallbackState]);

    const handleLoadTemplate = useCallback((template: ChatState) => {
        // Revive timestamps
        const messagesWithDates = template.messages.map(msg => ({
            ...msg,
            senderId: editorId(msg.senderId),
            timestamp: new Date(msg.timestamp),
        }));
        setChatState({ ...template, people: template.people.map(p => ({ ...p, id: editorId(p.id) })), messages: messagesWithDates });
        toast.success("Template loaded successfully.");
    }, [setChatState]);

    const handleBulkDataImport = useCallback((data: ParsedChat) => {
        setChatState(prev => ({
            ...prev,
            people: data.participants.length > 0 ? ensureParticipants(data.participants) : prev.people,
            messages: data.messages,
        }));
    }, [setChatState]);

    const handleSmartFill = useCallback((data: ParsedChat) => {
        setChatState(prev => ({
            ...prev,
            people: data.participants.length > 0 ? ensureParticipants(data.participants) : prev.people,
            messages: data.messages,
        }));
    }, [setChatState]);

    const randomizeState = useCallback(() => {
        const {platform, appearance, messages} = chatState;
        const style = appearance.chatStyle ?? 'mixed';
        const options = isAIPlatform(platform) ? aiScenarios
            : style === 'indian' ? indianScenarios
            : style === 'global' ? globalScenarios : [...globalScenarios, ...indianScenarios];
        const scenario = pickScenario(options, s => s.messages[0].text === messages[0]?.text);
        const name = isAIPlatform(platform) ? AI_PROVIDER_CONFIG[platform].label : scenario.contactName ?? 'Contact';
        const contact = {name, avatar: isAIPlatform(platform) ? undefined : getAvatarUrl(name)};
        const now = Date.now();
        setChatState(prev => ({
            ...prev,
            chatType: 'direct',
            people: [{id:'friend',name:'You',isOnline:true}, {id:'user',...contact,isOnline:true}],
            messages: scenario.messages.map((m,i)=>({
                ...m,
                id:crypto.randomUUID(),
                senderId:m.isOwn ? 'friend' : 'user',
                timestamp:getConversationTimestamp(i, scenario.messages.length, now),
            })),
        }));
        toast.success(scenario.name);
    }, [setChatState, chatState]);

    return {
        studio,
        chatState,
        handlePlatformChange,
        handleChatTypeChange,
        handleAddMessage,
        handleRemoveMessage,
        handleUpdatePerson,
        handleAddPerson,
        handleRemovePerson,
        handleUpdateMessage,
        handleAppearanceChange,
        handleAiModelChange,
        handleReorderMessages,
        globalReplaceSenderName,
        handleResetState,
        handleLoadTemplate,
        handleBulkDataImport,
        handleSmartFill,
        randomizeState,
    };
};
