import { pickScenario } from './scenarios';
import { createEditorDraft } from "./useEditorDraft";
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import { AppearanceSettings } from '@/types/chat';
import { storyScenarios } from './scenarios/stories';

export type StoryPlatform = 'instagram' | 'snapchat' | 'whatsapp' | 'messenger';

export interface StorySlide {
    id: string;
    imageUrl: string | null; // null = no image
}

export interface StoriesState {
    platform: StoryPlatform;
    username: string;
    verified: boolean;
    timeAgo: string;
    slides: StorySlide[];
    activeSlideIndex: number;
    postedAt: string;
    appearance: AppearanceSettings;
}

const places = ['evening','paris','lake','city'];
const defaultSlide = (index = 0): StorySlide => ({ id: uuidv4(), imageUrl: '/stories/' + places[index % places.length] + '.webp' });

const INITIAL_STATE: StoriesState = {
    platform: 'instagram',
    username: 'kavya.frames',
    verified: true,
    timeAgo: '12m',
    slides: [defaultSlide()],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: {
        darkMode: false,
        showTimestamps: true,
        showStatus: true,
        use24HourFormat: false,
        showDeviceStatusBar: true,
        showDeviceFrame: true,
        statusBarTime: '9:41',
        batteryLevel: 100,
        transparentBackground: false,
        isTyping: false,
    },
};

const useDraft = createEditorDraft<StoriesState>('Stories');

export const useStoriesState = () => {
    const [state, setState, studio] = useDraft(INITIAL_STATE);

    const setPlatform = (platform: StoryPlatform) =>
        setState(prev => ({ ...prev, platform }));

    const setUsername = (username: string) =>
        setState(prev => ({ ...prev, username }));

    const setVerified = (verified: boolean) =>
        setState(prev => ({ ...prev, verified }));

    const setTimeAgo = (timeAgo: string) =>
        setState(prev => ({ ...prev, timeAgo }));

    const setPostedAt = (postedAt: string) =>
        setState(prev => ({ ...prev, postedAt }));

    const setActiveSlide = (index: number) =>
        setState(prev => ({ ...prev, activeSlideIndex: index }));

    const addSlide = () => {
        setState(prev => ({
            ...prev,
            slides: [...prev.slides, defaultSlide(prev.slides.length)],
            activeSlideIndex: prev.slides.length,
        }));
    };

    const updateSlideImage = (index: number, imageUrl: string | null) => {
        setState(prev => ({
            ...prev,
            slides: prev.slides.map((s, i) => i === index ? { ...s, imageUrl } : s),
        }));
    };

    const removeSlide = (index: number) => {
        if (state.slides.length <= 1) return;
        setState(prev => {
            const slides = prev.slides.filter((_, i) => i !== index);
            return {
                ...prev,
                slides,
                activeSlideIndex: index < prev.activeSlideIndex ? prev.activeSlideIndex - 1 : Math.min(prev.activeSlideIndex, slides.length - 1),
            };
        });
    };

    const setAppearance = (updates: Partial<StoriesState['appearance']>) =>
        setState(prev => ({ ...prev, appearance: { ...prev.appearance, ...updates } }));

    const handleReset = () => setState(INITIAL_STATE);

    const loadTemplate = (template: Partial<StoriesState>) => {
        setState(prev => ({
            ...prev,
            ...template,
            activeSlideIndex: template.activeSlideIndex ?? 0,
            slides: template.slides?.map(s => ({ ...s, id: uuidv4() })) || prev.slides,
            appearance: { ...prev.appearance, ...(template.appearance || {}) }
        }));
    };

    const randomizeState = () => {
        const scenario = pickScenario(storyScenarios.filter(s => s.platform === state.platform), s => s.username === state.username);
        
        setState(prev => ({
            ...prev,
            username: scenario.username,
            verified: false,
            slides: scenario.slides.map(s => ({ ...s, id: uuidv4() })),
            activeSlideIndex: 0,
            postedAt: new Date().toISOString().slice(0, 16),
        }));
        
        toast.success(`Randomized: ${scenario.name}`);
    };

    return {
        studio,
        state,
        setPlatform,
        setUsername,
        setVerified,
        setTimeAgo,
        setPostedAt,
        setActiveSlide,
        addSlide,
        updateSlideImage,
        removeSlide,
        setAppearance,
        handleReset,
        loadTemplate,
        randomizeState,
    };
};
