import type { Platform } from '@/types/chat';

export const CHAT_PLATFORMS: Platform[] = [
  'whatsapp', 'discord', 'imessage', 'instagram', 'telegram', 'messenger',
  'tiktok', 'slack', 'reddit', 'snapchat', 'line', 'teams', 'signal',
  'tinder', 'wechat', 'x',
];

export const isChatPlatform = (value: string): value is Platform =>
  CHAT_PLATFORMS.includes(value as Platform);
