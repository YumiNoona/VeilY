import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { PlatformIcon } from './icons/PlatformIcons';

import { Mail } from 'lucide-react';

import { pillStyle } from "@/lib/pill-style";

const networks = {
  generic: ['Mail','currentColor'], gmail: ['Gmail',''], outlook: ['Outlook',''],
  snapchat: ['Snapchat','#111'], messenger: ['Messenger','#0084ff'], whatsapp: ['WhatsApp','#20be62'],
  twitter: ['X','#111'], instagram: ['Instagram','#e03d78'], tiktok: ['TikTok','#111'],
  youtube: ['YouTube','#f00'], linkedin: ['LinkedIn','#0a66c2'], facebook: ['Facebook','#1877f2'], reddit: ['Reddit','#ff4500'],
};

export function NetworkTabs<T extends keyof typeof networks>({items,value,onChange,comments=false,kind}: {
  items:T[]; value:T; onChange:(network:T)=>void; comments?:boolean; kind?:'story'|'email';
}) {
  return <Tabs value={value} onValueChange={id=>onChange(id as T)} className="network-picker">
    <TabsList aria-label={kind || (comments?'Comment platform':'Post platform')} className="network-tabs" style={pillStyle(items, value)}>
      {items.map(id=>{
        const [name,color]=networks[id];
        const type=comments ? id==='twitter' ? 'replies' : 'comments' : 'post';
        const label = kind==='email' ? (id==='generic' ? 'Generic email' : name)
          : kind==='story' ? name+(id==='whatsapp'?' status':' story') : name+' '+type;
        return <TabsTrigger key={id} value={id} data-brand={id} aria-label={label}>
          {id==='generic' ? <Mail size={19}/> : id==='gmail' ? <svg viewBox="0 0 24 20" className="h-5 w-5">
    <path fill="#4285f4" d="M0 5l4 3v11H2q-2 0-2-2z"/>
    <path fill="#34a853" d="M24 5l-4 3v11h2q2 0 2-2z"/>
    <path fill="#ea4335" d="M4 2l8 6 8-6v6l-8 6-8-6z"/>
    <path fill="#c5221f" d="M0 5V3q0-4 4-1v6z"/>
    <path fill="#fbbc04" d="M24 5V3q0-4-4-1v6z"/>
</svg> :
            <PlatformIcon platform={id} style={{color}} className="h-[19px] w-[19px]"/>}
        </TabsTrigger>;
      })}
    </TabsList>
  </Tabs>;
}
