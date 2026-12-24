import type { ReactNode } from 'react';
import { Clapperboard, House, MoreHorizontal, Search, Signal, SquarePlus, Wifi } from 'lucide-react';
import { FeedHeader } from './FeedHeader';

type Props = {
  dark: boolean;
  author?: {avatar: string; handle: string};
  comments?: boolean;
  children: ReactNode;
};

export function InstagramPhone({dark, author, comments, children}: Props) {
  return <div className={'ig-phone ' + (dark ? 'ig-night' : '')}>
    <div className={comments ? 'ig-underlay' : undefined}>
      <div className="relative flex h-[62px] items-center justify-between pl-12 pr-8 font-semibold">
        9:41
        <div className="absolute left-1/2 top-3 h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black"/>
        <div className="flex items-center gap-1">
          <Signal size={19} strokeWidth={3}/><Wifi size={18} strokeWidth={2.7}/>
          <span className="relative h-[13px] w-[26px] rounded-[4px] border border-current/40 p-[1px]">
            <span className="block h-full w-[95%] rounded-[2px] bg-current"/>
            <span className="absolute -right-1 top-[3px] h-[5px] w-[2px] rounded-r-sm bg-current opacity-50"/>
          </span>
        </div>
      </div>
      <FeedHeader platform="instagram" dark={dark}/>
      {comments && author && <div className="flex items-center gap-3 px-4 pb-8 pt-3 text-sm font-semibold">
        {author.avatar && <img className="size-9 rounded-full object-cover" src={author.avatar} alt=""/>}
        <span className="truncate">{author.handle}</span><MoreHorizontal className="ml-auto"/>
      </div>}
    </div>
    <div className={comments ? 'ig-content ig-sheet' : 'ig-content'}>
      {comments && <FeedHeader platform="instagram" dark={dark} comments/>}
      {children}
    </div>
    {!comments && <div className="flex h-[52px] items-center justify-between border-t border-current/10 px-6">
      <House size={26} fill="currentColor"/><Search size={27}/><SquarePlus size={26}/><Clapperboard size={25}/>
      {author?.avatar && <img src={author.avatar} className="size-7 rounded-full object-cover" alt=""/>}
    </div>}
    <div className="mx-auto mb-2 mt-[18px] h-[5px] w-[140px] rounded-full bg-current"/>
  </div>;
}
