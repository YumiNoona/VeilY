import { PlatformIcon } from './icons/PlatformIcons';
import { ListFilter, Home, Bell, MessageCircle, Menu, PlusSquare, ArrowLeft, ChevronLeft, MoreHorizontal, MoreVertical, Search, X } from 'lucide-react';
import { useDevice } from './StudioCanvas';

export function FeedHeader({platform, comments, dark, count}: {platform:string; comments?:boolean; dark:boolean; count?: number}) {
  const device = useDevice();
  if (device === 'desktop') {
    const colors = dark ? 'text-white border-white/15 bg-zinc-950' : 'text-[#17191c] border-black/10 bg-white';
    if (platform === 'twitter') return <div className={'flex items-center gap-7 px-4 pb-4 text-xl font-bold '+colors}><ArrowLeft size={20}/>Post</div>;
    const name = ({youtube:'YouTube',instagram:'Instagram',tiktok:'TikTok',reddit:'reddit'} as Record<string,string>)[platform];
    return <div className={'mb-3 flex h-12 items-center gap-3 border-b px-2 pb-3 '+colors}>
      {['youtube','reddit'].includes(platform) && <Menu size={21}/>}
      <PlatformIcon platform={platform} className="h-7 w-7"/>
      {name && <strong className={'text-lg tracking-tight '+(platform==='instagram'?'font-serif italic':'')}>{name}</strong>}
      <div className="mx-1 flex flex-1 items-center gap-2 rounded-full border border-current/15 px-3 py-1.5 text-sm opacity-70">
        <Search size={16}/>Search
      </div>
      {['linkedin','facebook'].includes(platform) && <Home size={21}/>}
      {['youtube','instagram','tiktok'].includes(platform) ? <PlusSquare size={21}/> : <MessageCircle size={21}/>}
      <Bell size={21}/>
    </div>;
  }
  if (comments && platform !== 'twitter') {
    const youtube = platform==='youtube';
    const tiktok = platform==='tiktok';
    return <header className={'relative flex items-center gap-2 border-b px-4 pb-3 pt-5 font-semibold '+
      (youtube ? 'justify-start text-lg ' : 'justify-center text-[15px] ')+
      (dark ? 'border-white/10 text-white' : 'border-black/10 text-black')}>
      <span className="absolute top-1.5 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-zinc-400/50"/>
      <span>{tiktok ? count+' comments' : 'Comments'}</span>
      {youtube && <><span className="text-sm font-normal opacity-65">{count}</span><ListFilter className="ml-auto mr-9" size={20}/></>}
      <X className="absolute right-4" size={21}/>
    </header>;
  }
  const ios = device === 'ios';
  const title = comments ? platform === 'twitter' ? 'Post' : 'Comments' :
    ({ instagram:'Posts', twitter:'Post', linkedin:'Post', facebook:'Posts', reddit:'Post' } as Record<string,string>)[platform];

  return <div className={'relative flex h-12 items-center gap-4 border-b px-4 font-semibold ' +
    (dark ? 'border-white/10 bg-black text-white' : 'bg-white text-black')}>
    {ios ? <ChevronLeft size={26}/> : <ArrowLeft size={22}/>}
    <span className={ios ? 'absolute left-1/2 -translate-x-1/2' : ''}>{title}</span>
    <div className="ml-auto flex items-center gap-4">
      {platform === 'reddit' && <Search size={20}/>}
      {ios ? <MoreHorizontal size={20}/> : <MoreVertical size={20}/>}
    </div>
  </div>;
}
