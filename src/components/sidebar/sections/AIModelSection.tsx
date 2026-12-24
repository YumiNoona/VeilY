import { AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Bot } from "lucide-react";
import { Platform } from "@/types/chat";
import { Input } from "@/components/ui/input";
import { AI_PROVIDER_CONFIG, getAIModelDisplayName, isAIPlatform, type AIPlatform } from "@/lib/ai-models";
import { AILogo } from "@/components/platforms/AIIdentity";

interface AIModelSectionProps {
  platform: Platform;
  onPlatformChange: (platform: Platform) => void;
  model: string;
  onModelChange: (model: string) => void;
}

export function AIModelSection({ platform, onPlatformChange, model, onModelChange }: AIModelSectionProps) {
  const provider = isAIPlatform(platform) ? platform : 'chatgpt';
  return <AccordionItem value="app-model" className="overflow-hidden rounded-xl border bg-card shadow-sm">
    <AccordionTrigger className="px-3 py-3 hover:no-underline">
      <div className="flex items-center gap-2.5"><span className="grid size-7 place-items-center rounded-lg bg-slate-100"><Bot size={16}/></span><span>AI assistant</span></div>
    </AccordionTrigger>
    <AccordionContent className="space-y-4 px-3 pb-4">
      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(AI_PROVIDER_CONFIG) as AIPlatform[]).map(id =>
          <button key={id} data-brand={id} type="button" aria-pressed={provider === id}
            className="app-choice"
            onClick={() => onPlatformChange(id)}>
            <AILogo provider={id}/>{AI_PROVIDER_CONFIG[id].label}
          </button>)}
      </div>
      <label className="block">Model name
        <Input className="mt-1.5" value={model}
          placeholder={getAIModelDisplayName(provider)} onChange={e => onModelChange(e.target.value)}/>
      </label>
    </AccordionContent>
  </AccordionItem>;
}
