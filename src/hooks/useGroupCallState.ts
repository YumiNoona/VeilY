import { createEditorDraft } from "./useEditorDraft";
import { useCallback } from "react";
import { CallState, CallParticipant, CallPlatform } from "@/types/chat";
import { toast } from "sonner";

const initialParticipants: CallParticipant[] = [
    { id: '1', name: 'Aarav Patel', avatar: '/avatars/indian/indian-03.webp', isMuted: false, isCameraOff: false, isSpeaking: true },
    { id: '2', name: 'Priya Sharma', avatar: '/avatars/indian/indian-02.webp', isMuted: true, isCameraOff: false, isSpeaking: false },
    { id: '3', name: 'Kabir Singh', avatar: '/avatars/indian/indian-06.webp', isMuted: false, isCameraOff: true, isSpeaking: false },
];


const initialCallState: CallState = {
    platform: 'whatsapp',
    participants: initialParticipants,
    title: 'Weekend Plans',
    meetingCode: 'abc-defg-hij',
    duration: '04:20',
    layout: 'grid',
    quality: 'hd',
    showNames: true,
    showTimer: true,
    backgroundBlur: false,
    isScreenSharing: false,
    sharedMedia: undefined,
    showCaptions: false,
    showChatPanel: false,
    showParticipantPanel: false,
    isSignalLow: false,
    isRecording: false,
};

const useDraft = createEditorDraft<CallState>('GroupCall');

export const useGroupCallState = () => {
    const [callState, setCallState, studio] = useDraft(initialCallState);



    const updatePlatform = useCallback((platform: CallPlatform) => {
        setCallState(prev => ({ ...prev, platform }));
        toast.success(`Switched to ${platform} call mode`);
    }, [setCallState]);

    const updateDuration = useCallback((duration: string) => {
        setCallState(prev => ({ ...prev, duration }));
    }, [setCallState]);

    const addParticipant = useCallback((participant: CallParticipant) => {
        setCallState(prev => ({ ...prev, participants: [...prev.participants, participant] }));
    }, [setCallState]);

    const updateParticipant = useCallback((id: string, updates: Partial<CallParticipant>) => {
        setCallState(prev => ({
            ...prev,
            participants: prev.participants.map(p => p.id === id ? { ...p, ...updates } : p)
        }));
    }, [setCallState]);

    const updateSettings = useCallback((updates: Partial<CallState>) => {
        setCallState(prev => ({ ...prev, ...updates }));
    }, [setCallState]);

    const removeParticipant = useCallback((id: string) => {
        setCallState(prev => {
            if (prev.participants.length <= 1) {
                toast.error("At least one participant is required");
                return prev;
            }
            return { ...prev, participants: prev.participants.filter(p => p.id !== id) };
        });
    }, [setCallState]);

    const resetCall = useCallback(() => {
        setCallState(initialCallState);
        toast.success("Call state reset");
    }, [setCallState]);

    const toggleSignal = useCallback(() => {
        setCallState(prev => ({ ...prev, isSignalLow: !prev.isSignalLow }));
    }, [setCallState]);

    const toggleRecording = useCallback(() => {
        setCallState(prev => ({ ...prev, isRecording: !prev.isRecording }));
    }, [setCallState]);

    return {
        studio,
        callState,
        updatePlatform,
        updateDuration,
        addParticipant,
        updateParticipant,
        updateSettings,
        removeParticipant,
        resetCall,
        toggleSignal,
        toggleRecording
    };
};
