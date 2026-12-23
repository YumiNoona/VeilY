import { Platform } from '@/types/chat';

export type AIPlatform = Extract<Platform, 'chatgpt' | 'claude' | 'gemini' | 'grok'>;

export const AI_PROVIDER_CONFIG = {
  chatgpt: { label: 'ChatGPT' },
  claude: { label: 'Claude' },
  gemini: { label: 'Gemini' },
  grok: { label: 'Grok' },
};

export function isAIPlatform(platform: Platform): platform is AIPlatform {
  return Object.prototype.hasOwnProperty.call(AI_PROVIDER_CONFIG, platform);
}

export function getAIModelDisplayName(platform: AIPlatform, model?: string): string {
  return model?.trim() || AI_PROVIDER_CONFIG[platform].label;
}
