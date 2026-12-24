import { getAvatarUrl } from '@/lib/avatar-utils';
import { Clapperboard, Compass, Hash, Headphones, PlusSquare, Home, Bell, MessageCircle, Search, SquarePen, Settings, Users, Bookmark, CalendarDays, Phone, MoreHorizontal } from 'lucide-react';
import type { Platform, Person, Message } from '@/types/chat';
import { PlatformIcon } from '../icons/PlatformIcons';
import { Avatar, formatTime } from './shared';
import { cn } from '@/lib/utils';

type Inbox = { title: string; accent: string; rail?: string; tabs?: string[]; sections?: string[]; search?: string };
const inboxes: Partial<Record<Platform, Inbox>> = {
  imessage: { title:'Messages', accent:'#007aff', search:'Search' },
  instagram: { title:'Messages', accent:'#7638fa', rail:'auto', tabs:['Primary','General','Requests'] },
  messenger: { title:'Chats', accent:'#0866ff', rail:'auto', tabs:['All','Unread','Groups'], search:'Search Messenger' },
  tiktok: { title:'Messages', accent:'#fe2c55', rail:'auto', tabs:['All','Requests'] },
  slack: { title:'Workspace', accent:'#611f69', rail:'#350d36', sections:['Threads','Mentions & reactions','Later','Channels','# general','# random','Direct messages'] },
  reddit: { title:'Chat', accent:'#ff4500', tabs:['Chats','Requests','Threads'] },
  snapchat: { title:'Chat', accent:'#0095ff', search:'Search or chat', tabs:['All','Unread','Groups'] },
  line: { title:'Chats', accent:'#06c755', rail:'#202837', tabs:['All','Friends','Groups'] },
  teams: { title:'Chat', accent:'#6264a7', rail:'auto', tabs:['Unread','Chats','Channels'], sections:['Discover','Mentions','Favorites','Chats'] },
  signal: { title:'Chats', accent:'#2c6bed', rail:'auto', search:'Search' },
  tinder: { title:'My Profile', accent:'#fd326b', tabs:['Matches','Messages'] },
  wechat: { title:'Chats', accent:'#07c160', rail:'auto', search:'Search' },
  x: { title:'Chat', accent:'#1d9bf0', rail:'auto', tabs:['All','Requests'], search:'Search Chat' },
};

export function DesktopInbox({platform, person, message, dark, hour24}: {
  platform: Platform; person: Person | null; message?: Message; dark: boolean; hour24: boolean;
}) {
  const spec = inboxes[platform];
  if (!spec) return null;
  const apple = platform === 'imessage';
  const slack = platform === 'slack';
  const rail = spec.rail;
  const items = platform === 'teams' ? [Bell,MessageCircle,CalendarDays,Phone,MoreHorizontal] :
    platform === 'instagram' ? [Home,Search,Compass,Clapperboard,MessageCircle,Bell,PlusSquare] :
    slack ? [Home,MessageCircle,Bell,Bookmark,Headphones] :
    platform === 'tiktok' ? [Home,Compass,Users,PlusSquare,MessageCircle] :
    platform === 'x' ? [Home,Search,Bell,MessageCircle,Bookmark,Users] : [MessageCircle,Users,Phone,Bookmark];
  const selected = apple || slack;
  const work = slack || platform === 'teams';
  const contacts = (work ? [
    ['Meera Iyer','I left two notes on page 8'], ['Daniel Kim','Can we do 3:30 instead?'], ['Tara Desai','Sent the revised invite'], ['Aditya Bose','Room 4 is free now'],
  ] : [
    ['Maya Chen','Found your keys by the kettle'], ['Kabir Singh','Photo'], ['Sofia Martinez','Two seats in row F?'], ['Daniel Kim','I’m outside the east gate'], ['Kavya Nair','Voice message'],
  ]).filter(([name]) => name !== person?.name);
  const rows = [person, ...contacts.map(([name]) => ({id:name,name,avatar:getAvatarUrl(name)}))];
  return <aside className={cn('flex h-full shrink-0 border-r text-sm',dark ? 'border-white/10 bg-[#191a1e] text-white':'border-black/10 bg-white text-[#151619]')}>
    {rail && <div className="flex w-[60px] flex-col items-center gap-7 border-r border-current/10 py-5"
      style={rail === 'auto' ? {} : {background:rail,color:'#fff'}}>
      <PlatformIcon platform={platform} className="h-7 w-7"/>
      {items.map((Icon,i) => <Icon key={i} size={22} style={{color:Icon === MessageCircle && !slack ? spec.accent:undefined}}/>)}
      <Settings size={20} className="mt-auto"/>
    </div>}
    <div className={cn('w-[294px] overflow-hidden p-3',slack && 'bg-[#49214d] text-white',!dark && ['imessage','wechat','teams'].includes(platform) && 'bg-[#f3f3f6]')}>
      {apple && <div className="mb-4 flex gap-2 p-1">{['#ff5e57','#febc2e','#28c840'].map(c => <span className="h-3 w-3 rounded-full" key={c} style={{background:c}}/>)}</div>}
      <div className={cn('mb-4 flex items-center justify-between px-2 py-2 text-xl font-bold',platform==='tinder' && 'rounded-xl bg-gradient-to-r from-pink-600 to-orange-400 p-4 text-white')}>
        {spec.title}<SquarePen size={19}/>
      </div>
      {!spec.sections && <div className={cn('mb-4 flex items-center gap-2 px-3 py-2 opacity-70',dark?'bg-white/10':'bg-black/5', apple || platform==='wechat' ? 'rounded-md':'rounded-full')}>
        <Search size={16}/>{spec.search ?? 'Search'}
      </div>}
      {spec.tabs && <div className="mb-4 flex items-center justify-around text-[13px] font-semibold">
        {spec.tabs.map((tab,i) => <span key={tab} className="border-b-2 px-2 py-2" style={{borderColor:i===(platform==='tinder'?1:0)?spec.accent:'transparent'}}>{tab}</span>)}
      </div>}
      {spec.sections?.map(s => <div key={s} className="flex items-center gap-2 px-3 py-1.5 font-medium opacity-80">{s.startsWith('# ') ? <><Hash size={15}/>{s.slice(2)}</> : s}</div>)}
      {rows.map((p,i) =>
        <div key={i} className={cn('flex items-center gap-3 rounded-xl px-3',slack?'py-1.5':'py-3',!i && (selected?'text-white':dark?'bg-white/10':'bg-black/5'))}
          style={{background:!i && selected ? apple ? spec.accent : '#1264a3':undefined}}>
          <Avatar person={p} size={slack?'sm':'md'} className={slack||platform==='wechat'?'rounded-md':''}/>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1"><span className="flex-1 truncate font-semibold">{p?.name ?? 'Conversation'}</span>
              {!slack && <span className="text-[11px] opacity-70">{!i && message ? formatTime(message.timestamp,hour24) : ['','Yesterday','Mon','Sun','Sat','Fri'][i]}</span>}
            </div>
            {!slack && <div className="truncate text-[13px] opacity-70">{i ? contacts[i-1][1] : message?.text || (message?.isVoiceNote?'Voice message':'')}</div>}
          </div>
        </div>)}
    </div>
  </aside>;
}
