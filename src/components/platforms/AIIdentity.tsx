import chatgpt from '@lobehub/icons-static-svg/icons/openai.svg';
import claude from '@lobehub/icons-static-svg/icons/claude-color.svg';
import gemini from '@lobehub/icons-static-svg/icons/gemini-color.svg';
import grok from '@lobehub/icons-static-svg/icons/grok.svg';
import { ChevronDown } from 'lucide-react';
import { EditableText } from '../ui/EditableText';
import { getAIModelDisplayName, type AIPlatform } from '@/lib/ai-models';

const logos = { chatgpt, claude, gemini, grok };
export function AILogo({provider, size=20, dark=false}: {provider: AIPlatform; size?:number; dark?:boolean}) {
  return <img alt="" src={logos[provider]} width={size} height={size}
    className={dark && (provider === 'chatgpt' || provider === 'grok') ? 'shrink-0 invert' : 'shrink-0'}/>;
}

export function ModelLabel({provider, model, change, dark, compact}: {
  provider: AIPlatform; model?:string; change?: (value:string)=>void; dark:boolean; compact?:boolean;
}) {
  return <div data-model-label className={"flex min-w-0 max-w-[72%] items-center gap-2 rounded-full px-2 py-1 " + (compact ? "text-sm font-medium" : "text-base font-semibold")}>
    {!compact && <AILogo provider={provider} dark={dark} size={21}/>}
    <EditableText className="min-w-0 truncate" inputClassName="w-40 min-w-0"
      value={getAIModelDisplayName(provider,model)} onSave={value=>change?.(value.trim())}/>
    <ChevronDown size={15} className="shrink-0 opacity-60"/>
  </div>;
}
