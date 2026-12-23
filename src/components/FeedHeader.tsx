import { ArrowLeft, ChevronLeft, MoreHorizontal, MoreVertical, Search, X } from 'lucide-react';
import { useDevice } from './StudioCanvas';

export function FeedHeader({platform, comments, dark}: {platform:string; comments?:boolean; dark:boolean}) {
  const device = useDevice();
  if (device === 'desktop') return null;
  const ios = device === 'ios';
  const title = comments ? platform === 'twitter' ? 'Post' : 'Comments' :
    ({ instagram:'Posts', twitter:'Post', linkedin:'Post', facebook:'Posts', reddit:'Post' } as Record<string,string>)[platform];
  const sheet = comments && platform !== 'twitter';
  return <div className={'relative flex h-12 items-center gap-4 border-b px-4 font-semibold ' +
    (dark ? 'border-white/10 bg-black text-white' : 'bg-white text-black')}>
    {sheet ? <span className="mx-auto absolute left-1/2 top-1 h-1 w-9 -translate-x-1/2 rounded bg-gray-400/50"/> :
      ios ? <ChevronLeft size={26}/> : <ArrowLeft size={22}/>}
    <span className={ios || sheet ? 'absolute left-1/2 -translate-x-1/2' : ''}>{title}</span>
    <div className="ml-auto flex items-center gap-4">
      {platform === 'reddit' && <Search size={20}/>}
      {sheet ? <X size={20}/> : ios ? <MoreHorizontal size={20}/> : <MoreVertical size={20}/>}
    </div>
  </div>;
}
