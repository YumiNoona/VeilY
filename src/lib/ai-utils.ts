import { getApiUrl } from "./electron-utils";
import { ParsedChat } from "./parsers";
import { Message, Person } from "@/types/chat";

function parseResponse(rawText: string): ParsedChat {
  const jsonStr = rawText.replace(/```json\s*/g, "").replace(/```\s*$/g, "").trim();
  const parsed = JSON.parse(jsonStr);

  const messages: Message[] = (parsed.messages || []).map((msg: any, i: number) => ({
    id: crypto.randomUUID(),
    text: msg.text || "",
    senderId: msg.isOwn ? "friend" : "user",
    timestamp: new Date(Date.now() - (parsed.messages.length - i) * 120000),
    isOwn: msg.isOwn ?? false,
    image: msg.image || undefined,
  }));

  const participants: Person[] = (parsed.participants || []).map((p: any, i: number) => ({
    id: i === 0 ? "user" : i === 1 ? "friend" : crypto.randomUUID(),
    name: p.name || "User",
    isOnline: true,
    avatar: p.avatar || undefined,
  }));

  return { messages, participants };
}

function generateFallbackMock(platform: string): ParsedChat {
  const assistant = ['chatgpt','claude','gemini','grok'].includes(platform);
  const names = [assistant ? 'Assistant' : 'Priya Sharma', 'You'];
  const lines = assistant ? [
    'Help me write a sign for the office fridge.',
    'What keeps disappearing?',
    'My lunch. Yesterday someone even washed the box.',
    'To whoever enjoyed my dal and washed the box, thank you for doing the dishes. Tomorrow please leave the dal.',
  ] : [
    'Are we still meeting at the bookshop?',
    'Yeah, I’m by the front door. Where are you?',
    'Also by the front door.',
    'Does yours have a cat asleep in the window?',
    'Mine has a sign saying they moved in March.',
    'Stay there. I’ll come get you.',
  ];
  const msgs = lines.map((text, i) => ({ text, isOwn: i % 2 === (assistant ? 0 : 1) }));

  return {
    messages: msgs.map((m, i) => ({
      id: crypto.randomUUID(),
      text: m.text,
      senderId: m.isOwn ? "friend" : "user",
      timestamp: new Date(Date.now() - (msgs.length - i) * 120000),
      isOwn: m.isOwn,
    })),
    participants: names.slice(0, 2).map((name, i) => ({
      id: i === 0 ? "user" : "friend",
      name,
      isOnline: true,
    })),
  };
}

export async function generateSmartFill(prompt: string, platform: string, accessCode: string): Promise<ParsedChat> {
  if (!accessCode.trim()) return { ...generateFallbackMock(platform), sample: true };
  const response = await fetch(getApiUrl('/api/smart-fill'), {
    method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer ' + accessCode.trim()},
    body:JSON.stringify({prompt, platform}), signal:AbortSignal.timeout(28000),
  });
  if (response.status === 401) throw new Error('Check your Smart Fill access code.');
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Smart Fill unavailable. Clear the code to load an offline sample.');
  }
  return parseResponse(await response.text());
}
