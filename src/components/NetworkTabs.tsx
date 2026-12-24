import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { PlatformIcon } from './icons/PlatformIcons';

const networks = {
  twitter: ['X','#111'], instagram: ['Instagram','#e03d78'], tiktok: ['TikTok','#111'],
  youtube: ['YouTube','#f00'], linkedin: ['LinkedIn','#0a66c2'], facebook: ['Facebook','#1877f2'], reddit: ['Reddit','#ff4500'],
};

export function NetworkTabs<T extends keyof typeof networks>({items,value,onChange,comments=false}: {
  items:T[]; value:T; onChange:(network:T)=>void; comments?:boolean;
}) {
  return <Tabs value={value} onValueChange={id=>onChange(id as T)} className="network-picker">
    <TabsList aria-label={comments?'Comment platform':'Post platform'} className="network-tabs">
      {items.map(id=>{
        const [name,color]=networks[id];
        const type=comments ? id==='twitter' ? 'replies' : 'comments' : 'post';
        return <TabsTrigger key={id} value={id} data-brand={id} aria-label={name+' '+type}>
          <PlatformIcon platform={id} style={{color}} className="h-[19px] w-[19px]"/>
          <span>{name}</span>
        </TabsTrigger>;
      })}
    </TabsList>
  </Tabs>;
}
