import { createEditorDraft } from "./useEditorDraft";
import { useCallback } from "react";
import { toast } from 'sonner';
import { socialScenarios } from './scenarios/social';
import { getAvatarUrl } from '@/lib/avatar-utils';

export type SocialPlatform = 'twitter' | 'instagram' | 'linkedin' | 'facebook' | 'reddit';

export interface ThreadItem {
  id: string;
  parentId: string | null;
  author: {
    name: string;
    handle: string;
    avatar: string;
    verified: boolean;
  };
  content: {
    text: string;
    image: string | null;
    date: Date;
  };
  metrics: {
    likes: string;
    comments?: string;
    reposts?: string;
    views?: string;
  };
  depth?: number;
  isThreadContinuation?: boolean;
}

export interface SocialPostState {
  platform: SocialPlatform;
  author: {
    name: string;
    handle: string;
    avatar: string;
    verified: boolean;
  };
  content: {
    text: string;
    image: string | null;
    date: Date;
  };
  metrics: {
    likes: string;
    comments: string;
    reposts: string;
    views: string;
  };
  config: {
    theme: 'light' | 'dark';
    transparentBackground: boolean;
  };
  threadItems: ThreadItem[];
}

const defaultState: SocialPostState = {
  platform: 'twitter',
  author: {
    name: 'Neha Kulkarni',
    handle: 'nehakulkarni',
    avatar: getAvatarUrl('Neha Kulkarni'),
    verified: false,
  },
  content: {
    text: "Pune at sunset. A quiet moment above the city.",
    image: '/stories/rooftop-evening.png',
    date: new Date(),
  },
  metrics: {
    likes: '184',
    comments: '12',
    reposts: '9',
    views: '6.8K',
  },
  config: {
    theme: 'light',
    transparentBackground: true,
  },
  threadItems: [],
};

const useDraft = createEditorDraft<SocialPostState>('SocialPost');

export const useSocialPostState = () => {
  const [state, setState, studio] = useDraft(defaultState);

  // Auto-save


  const handleResetState = () => {
    setState(defaultState);
  };

  const setPlatform = useCallback((platform: SocialPlatform) =>
    setState(prev => prev.platform === platform ? prev : ({ ...prev, platform })), [setState]);

  const setAuthor = (author: Partial<SocialPostState['author']>) => 
    setState(prev => ({ ...prev, author: { ...prev.author, ...author } }));

  const setContent = (content: Partial<SocialPostState['content']>) => 
    setState(prev => ({ ...prev, content: { ...prev.content, ...content } }));

  const setMetrics = (metrics: Partial<SocialPostState['metrics']>) => 
    setState(prev => ({ ...prev, metrics: { ...prev.metrics, ...metrics } }));

  const setConfig = (config: Partial<SocialPostState['config']>) => 
    setState(prev => ({ ...prev, config: { ...prev.config, ...config } }));

  const setThreadItems = (threadItems: ThreadItem[] | ((prev: ThreadItem[]) => ThreadItem[])) => {
    setState(prev => ({
      ...prev,
      threadItems: typeof threadItems === 'function' ? threadItems(prev.threadItems) : threadItems
    }));
  };

  const loadTemplate = (templateState: SocialPostState) => {
    setState(templateState);
  };

  const randomizeState = () => {
    const scenario = socialScenarios[Math.floor(Math.random() * socialScenarios.length)];
    
    setState(prev => ({
      ...prev,
      platform: scenario.platform as SocialPlatform,
      author: {
        name: scenario.author.name,
        handle: scenario.author.handle,
        avatar: getAvatarUrl(scenario.author.name),
        verified: false,
      },
      content: {
        text: scenario.text,
        image: scenario.image ?? null,
        date: new Date()
      },
      metrics: {
        ...prev.metrics,
        ...scenario.metrics
      },
      config: {
        ...prev.config,
        theme: Math.random() > 0.5 ? 'dark' : 'light'
      },
      threadItems: [],
    }));
    
    toast.success(`Randomized: ${scenario.name}`);
  };

  return {
    studio,
    state,
    setPlatform,
    setAuthor,
    setContent,
    setMetrics,
    setConfig,
    setThreadItems,
    loadTemplate,
    randomizeState,
    handleResetState,
  };
};
