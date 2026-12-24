import { BackIcon, OptionsIcon } from './shared';
import { AudioLines, Folder, Phone, CirclePlus, Scissors, Smile, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { MessageContent, PlatformChatProps, getSenderName, getSenderAvatar, formatTime, getWallpaperStyle } from "./shared";

export function WeChatChat({ deviceView, messages, people, activePerson, chatType, appearance, onUpdateMessage, onUpdatePerson }: PlatformChatProps) {
  const displayPerson = activePerson || people.find(p => p.id !== 'user');
  const bgColor = appearance.darkMode ? 'bg-[#1e1e1e]' : 'bg-[#ededed]';
  const headerBg = appearance.darkMode ? 'bg-[#2e2e2e]' : 'bg-[#ededed]';
  const textColor = appearance.darkMode ? 'text-white' : 'text-black';

  return (
    <div className={cn("flex flex-col h-full", appearance.transparentBackground ? 'bg-transparent' : bgColor)}>
      <div className={cn("px-4 py-3 flex items-center border-b-[0.5px]", headerBg, appearance.darkMode ? "border-[#3a3a3a]" : "border-[#e0e0e0]")}>
        <span data-mock-control><BackIcon className={cn("w-6 h-6", textColor)} /></span>
        <h3 className={cn("flex-1 text-center font-bold text-[17px]", textColor)}>{chatType === 'group' ? 'Group Chat' : displayPerson?.name || 'Friend'}</h3>
        <OptionsIcon className={cn("w-6 h-6", textColor)} />
      </div>
      <div data-chat-scroll className={cn("flex-1 overflow-y-auto px-3 py-4 space-y-4", bgColor)} style={getWallpaperStyle(appearance)}>
        {messages.map((message, i) => {
          const senderAvatar = getSenderAvatar(message.senderId, people);
          const prevTimestamp = i > 0 ? messages[i - 1].timestamp : null;
          const showTime = i === 0 || (
            prevTimestamp && (new Date(message.timestamp).getTime() - new Date(prevTimestamp).getTime() > 300000)
          );
          return (
            <div key={message.id} className="flex flex-col">
              {appearance.showTimestamps && showTime && (
                <div className="flex justify-center mb-4">
                  <span className="text-[12px] text-[#b2b2b2]">{formatTime(message.timestamp, appearance.use24HourFormat ?? true)}</span>
                </div>
              )}
              <div className={cn("flex gap-3", message.isOwn ? "flex-row-reverse" : "flex-row")}>
                <div className="w-10 h-10 rounded-[4px] bg-[#62b900] flex-shrink-0 flex items-center justify-center text-white font-bold text-lg shadow-sm overflow-hidden">
                  {senderAvatar ? (
                    <img src={senderAvatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span>{message.isOwn ? 'Y' : (getSenderName(message.senderId, people).charAt(0) || 'F')}</span>
                  )}
                </div>
                <div className="relative flex min-w-0 flex-col">
                  {chatType === "group" && !message.isOwn && <span className="mb-1 truncate text-xs text-zinc-500">{getSenderName(message.senderId, people)}</span>}
                  <div className={cn(
                    "max-w-[280px] px-3 py-2.5 rounded-[4px] relative shadow-sm min-h-[40px] flex flex-col justify-center",
                    message.isOwn ? "bg-[#95ec69] text-black" : appearance.darkMode ? "bg-[#343434] text-white" : "bg-white text-black"
                  )} style={{ wordBreak: 'break-word' }}>
                    <div className={cn(
                      "absolute top-[14px] w-0 h-0 border-y-[6px] border-y-transparent",
                      message.isOwn ? "right-[-6px] border-l-[6px] border-l-[#95ec69]" : cn("left-[-6px] border-r-[6px]", appearance.darkMode ? "border-r-[#343434]" : "border-r-white")
                    )} />
                    {message.image && <img src={message.image} alt="" className="max-w-full rounded-sm mb-1" />}
                    <p data-chat-message data-reaction={message.reaction || undefined} className="text-[15px] leading-[1.4]"><MessageContent message={message} onUpdateMessage={onUpdateMessage} /></p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {appearance.isTyping && (
          <div className="flex justify-start mb-2">
            <div className={cn("px-3 py-2 rounded-lg shadow-sm flex items-center gap-1", appearance.darkMode ? "bg-[#3a3a3a]" : "bg-white")}>
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" />
            </div>
          </div>
        )}
      </div>
      {deviceView === "desktop" ? (
        <div className={cn("flex h-32 shrink-0 flex-col justify-between border-t p-4", headerBg, textColor, appearance.darkMode && "border-white/10")}>
          <div className="flex items-center gap-5">
            <Smile size={20}/><Folder size={20}/><Scissors size={20}/>
            <Phone size={20} className="ml-auto"/><Video size={21}/>
          </div>
          <span className="self-end rounded bg-black/5 px-6 py-1.5 text-sm text-[#07c160]">Send</span>
        </div>
      ) : (
        <div className={cn("flex items-center gap-2 border-t px-2 py-2", textColor, appearance.darkMode ? "border-white/10 bg-[#252525]" : "border-black/10 bg-[#f7f7f7]")}>
          <span className="grid size-7 place-items-center rounded-full border-2 border-current"><AudioLines size={16}/></span>
          <div className={cn("h-10 flex-1 rounded-md", appearance.darkMode ? "bg-[#333]" : "bg-white")}/>
          <Smile size={28} strokeWidth={1.6}/><CirclePlus size={28} strokeWidth={1.6}/>
        </div>
      )}
    </div>
  );
}
