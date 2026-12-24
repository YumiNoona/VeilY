import { BackIcon, OptionsIcon } from './shared';
import { Video, Phone, Plus, Camera, Mic, Smile } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateSeparator, MessageContent, PlatformChatProps, getSenderName, formatTime, getWallpaperStyle } from "./shared";

export function TeamsChat({ messages, people, activePerson, chatType, appearance, onUpdateMessage, onUpdatePerson }: PlatformChatProps) {
  const displayPerson = activePerson || people.find(p => p.id !== 'user');
  const bgColor = appearance.darkMode ? 'bg-[#1f1f1f]' : 'bg-[#f0f0f0]';
  const headerBg = appearance.darkMode ? 'bg-[#292929]' : 'bg-white';
  const textColor = appearance.darkMode ? 'text-white' : 'text-[#242424]';
  const subtextColor = appearance.darkMode ? 'text-[#c8c6c4]' : 'text-[#616161]';

  return (
    <div className={cn("flex flex-col h-full", appearance.transparentBackground ? 'bg-transparent' : bgColor)}>
      <div className={cn("px-4 py-2 flex items-center shadow-sm z-10", headerBg)}>
        <BackIcon className={cn("mr-2",textColor)}/>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {displayPerson?.avatar ? (
            <img src={displayPerson.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#D1D1D1] flex items-center justify-center text-white text-sm font-bold">
              {displayPerson?.name?.charAt(0)}
            </div>
          )}
          <div>
            <h3 className={cn("font-semibold text-[14px]", textColor)}>{chatType === 'group' ? 'Group Chat' : displayPerson?.name}</h3>
            <p className="text-[11px] text-[#616161]">Chat</p>
          </div>
        </div>
        <div className="flex gap-4 text-[#616161]">
          <Video className="w-5 h-5" />
          <Phone className="w-5 h-5" />
          <OptionsIcon className="w-5 h-5" />
        </div>
      </div>
      <div data-chat-scroll className="flex-1 overflow-y-auto p-4 space-y-4" style={getWallpaperStyle(appearance)}>
        {appearance.showTimestamps && messages.length > 0 && (
          <div className="flex justify-center">
            <span className="text-[11px] text-[#616161]">{formatDateSeparator(new Date(messages[0].timestamp))}</span>
          </div>
        )}
        {messages.map((message) => {
          const isOwn = message.isOwn;
          return (
            <div key={message.id} className={cn("flex flex-col group", isOwn ? "items-end" : "items-start")}>
              <div className={cn(
                "p-3 rounded-md shadow-sm max-w-[85%] min-w-[120px]",
                isOwn ? appearance.darkMode ? "bg-[#2b2b40] text-white" : "bg-[#e8ebfa] text-[#242424]" : appearance.darkMode ? "bg-[#333333] text-white" : "bg-white text-[#242424]"
              )} style={{ wordBreak: 'break-word' }}>
                <div className="flex justify-between items-baseline mb-1 gap-4">
                  <span className={cn("font-semibold text-[11px]", textColor)}>
                    {isOwn ? 'You' : getSenderName(message.senderId, people)}
                  </span>
                </div>
                {message.image && <img src={message.image} alt="" className="max-w-full rounded mb-2" />}
                <p data-chat-message data-reaction={message.reaction || undefined} className="text-[14px] leading-[1.4]"><MessageContent message={message} onUpdateMessage={onUpdateMessage} /></p>
              </div>
              {appearance.showTimestamps && <span className={cn("text-[10px] mt-0.5 px-1", subtextColor)}>
                {formatTime(message.timestamp, appearance.use24HourFormat)}
              </span>}
            </div>
          );
        })}
        {appearance.isTyping && (
          <div className="flex justify-start mb-2">
            <div className={cn("px-3 py-2 rounded-lg shadow-sm flex items-center gap-1", appearance.darkMode ? "bg-[#3b3b3b]" : "bg-white")}>
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" />
            </div>
          </div>
        )}
      </div>
      <div className={cn("p-4", headerBg)}>
        <div className="flex items-center gap-3">
          <span data-mock-control className="w-8 h-8 rounded-full bg-[#5B5FC7] flex items-center justify-center text-white">
            <Plus className="w-5 h-5" />
          </span>
          <div className="flex-1 border rounded-sm px-3 py-2 bg-white">
            <input type="text" placeholder="Type a message" className="w-full text-[13px] outline-none placeholder:text-[#616161]" readOnly />
          </div>
          <div className="flex gap-2 text-[#616161]">
            <Smile className="w-5 h-5" />
            <Camera className="w-5 h-5" />
            <Mic className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
