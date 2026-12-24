import { pillStyle } from "@/lib/pill-style";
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
  return <div className="network-picker">
      <div className="network-tabs" style={pillStyle(Object.keys(AI_PROVIDER_CONFIG), provider)} role="group" aria-label="AI assistant">
        {(Object.keys(AI_PROVIDER_CONFIG) as AIPlatform[]).map(id =>
          <button key={id} data-brand={id} type="button" aria-pressed={provider === id}
            aria-label={AI_PROVIDER_CONFIG[id].label}
            onClick={() => onPlatformChange(id)}>
            <AILogo provider={id}/>
          </button>)}
      </div>
      <label className="block mt-3">Model name
        <Input className="mt-1.5" value={model}
          placeholder={getAIModelDisplayName(provider)} onChange={e => onModelChange(e.target.value)}/>
      </label>
    </div>;
}
