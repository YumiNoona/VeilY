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
  const names = ["Priya", "Arjun", "Sarah", "Jake"];
  const msgs = [
    { text: "Hey! Are you free to chat?", isOwn: false },
    { text: "Yeah, what's up?", isOwn: true },
    { text: "Just wanted to test this mockup tool. Looks amazing so far!", isOwn: false },
    { text: "Right? It's pretty cool. Want to try the AI fill?", isOwn: true },
    { text: "Let's do it! What platform should we mock?", isOwn: false },
    { text: "How about WhatsApp? Classic choice.", isOwn: true },
  ];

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
  const response = await fetch('/api/smart-fill', {
    method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer ' + accessCode.trim()},
    body:JSON.stringify({prompt, platform}), signal:AbortSignal.timeout(28000),
  });
  if (response.status === 401) throw new Error('Check your Smart Fill access code.');
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Smart Fill unavailable. Clear the code to load an offline sample.');
  }
  return parseResponse(await response.text());
}
