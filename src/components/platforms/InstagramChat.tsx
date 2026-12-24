import { BackIcon } from './shared';
import { Camera, Phone, Video, Mic, Image, Heart, Users, Edit2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { EditableText } from "@/components/ui/EditableText";
import { MessageContent, PlatformChatProps, formatTime, isSameDay, formatDateSeparator, getWallpaperStyle } from "./shared";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditMessageModal } from "@/components/modals/EditMessageModal";
import { useState } from "react";

export function InstagramChat({ messages, people, activePerson, chatType, appearance, onUpdateMessage, onRemoveMessage, onUpdatePerson }: PlatformChatProps) {
  const displayPerson = activePerson || people.find(p => p.id !== 'user');
  const bgColor = appearance.darkMode ? 'bg-black' : 'bg-white';
  const textColor = appearance.darkMode ? 'text-white' : 'text-black';
  const subtextColor = appearance.darkMode ? 'text-[#a8a8a8]' : 'text-[#8e8e8e]';
  const otherBubble = appearance.darkMode ? 'bg-[#262626]' : 'bg-[#efefef]';
  const [editingMessage, setEditingMessage] = useState<{ id: string, text: string } | null>(null);


  return (
    <div className={cn("flex flex-col h-full font-instagram", appearance.transparentBackground ? 'bg-transparent' : bgColor)}>
      <div className={cn("px-3 py-2 flex items-center shadow-sm z-10", bgColor)}>
        <span data-mock-control className="p-1"><BackIcon className={cn("w-6 h-6", textColor)} /></span>
        <div className="ml-2 flex items-center gap-3 flex-1">
          {displayPerson?.avatar ? (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888] p-[2px]">
              <img src={displayPerson.avatar} alt="" className={cn("w-full h-full rounded-full object-cover border-2", appearance.darkMode ? "border-black" : "border-white")} />
            </div>
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888] p-[2px]">
              <div className={cn("w-full h-full rounded-full flex items-center justify-center text-sm font-semibold", bgColor, textColor)}>
                {chatType === 'group' ? <Users className="w-4 h-4" /> : displayPerson?.name?.charAt(0)}
              </div>
            </div>
          )}
          <div>
            <p className={cn("font-semibold text-[15px] leading-tight", textColor)}>
              {chatType === 'group' ? people.filter(p => p.id !== 'user').map(p => p.name).join(', ') : (
                <EditableText value={displayPerson?.name || 'Contact'} onSave={(newName) => displayPerson && onUpdatePerson?.({ ...displayPerson, name: newName })} />
              )}
            </p>
            {appearance.showStatus && (
              <p className={cn("text-[11px]", subtextColor)}>
                {appearance.statusText || (displayPerson?.isOnline ? 'Active now' : 'Active 2h ago')}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-5 px-2">
          <Phone className={cn("w-6 h-6", textColor)} />
          <Video className={cn("w-6 h-6", textColor)} />
        </div>
      </div>
      <div data-chat-scroll className={cn("flex-1 overflow-y-auto px-4 py-2 space-y-1 mt-1", bgColor)} style={getWallpaperStyle(appearance)}>
        {messages.map((message, i) => {
          const msgDate = new Date(message.timestamp);
          const prevMsgDate = i > 0 ? new Date(messages[i - 1].timestamp) : null;
          const showDateSeparator = !prevMsgDate || !isSameDay(msgDate, prevMsgDate);
          const isLastOwn = message.isOwn && i === messages.length - 1;
          const startsRun = showDateSeparator || messages[i - 1]?.senderId !== message.senderId;
          const endsRun = messages[i + 1]?.senderId !== message.senderId || !isSameDay(msgDate, new Date(messages[i + 1].timestamp));
          const sender = people.find(person => person.id === message.senderId);
          return (
            <div key={message.id} className="flex flex-col" style={{ marginTop: startsRun ? 8 : 2 }}>
              {appearance.showTimestamps && (showDateSeparator || (prevMsgDate && +msgDate - +prevMsgDate > 900000)) && (
                <div className="flex justify-center my-4">
                  <span className={cn("text-[11px] font-medium opacity-60 uppercase tracking-tighter", textColor)}>{formatDateSeparator(msgDate)} · {formatTime(msgDate, appearance.use24HourFormat)}</span>
                </div>
              )}
              <div className={cn("relative flex flex-col", message.isOwn ? "items-end" : "items-start pl-9")}>
                {!message.isOwn && endsRun && sender?.avatar && <img src={sender.avatar} alt="" className="absolute bottom-0 left-0 h-7 w-7 rounded-full object-cover" />}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div className={cn("max-w-[80%] px-4 py-2 rounded-[22px] cursor-pointer group hover:brightness-95 transition-all outline-none relative", message.isOwn ? "bg-gradient-to-tr from-[#5561f6] to-[#9b35ef] text-white" : cn(otherBubble, textColor), !startsRun && (message.isOwn ? "rounded-tr-md" : "rounded-tl-md"), !endsRun && (message.isOwn ? "rounded-br-md" : "rounded-bl-md"))} style={{ wordBreak: 'break-word' }}>
                      {message.image && <img src={message.image} alt="" className="max-w-full rounded-lg mb-1" />}
                      <p data-chat-message data-reaction={message.reaction || undefined} className="text-[15px] leading-[20px]">
                        <MessageContent message={message} />
                      </p>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align={message.isOwn ? "end" : "start"} className="w-40">
                    <DropdownMenuItem 
                      className="cursor-pointer gap-2"
                      onClick={() => {
                        setEditingMessage({ id: message.id, text: message.text });
                      }}
                    >
                      <Edit2 className="w-4 h-4" />
                      <span>Edit</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                      onClick={() => onRemoveMessage?.(message.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                {appearance.showStatus && isLastOwn && (
                  <span className={cn("text-[10px] mt-0.5 px-2 opacity-60", subtextColor)}>
                    Seen
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {appearance.isTyping && (
          <div className="flex justify-start mb-2">
            <div className={cn("px-3 py-2 rounded-lg shadow-sm flex items-center gap-1", otherBubble)}>
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" />
            </div>
          </div>
        )}
      </div>
      <div className={cn("p-3", bgColor)}>
        <div className={cn("flex items-center gap-3 rounded-full border pl-1 pr-4 py-1", appearance.darkMode ? "border-[#363636]" : "border-[#dbdbdb]")}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#3797f0] text-white"><Camera size={21} /></span>
          <input type="text" placeholder="Message..." className={cn("flex-1 bg-transparent text-[15px] outline-none", textColor, "placeholder:text-[#a8a8a8]")} readOnly />
          <div className="flex gap-4">
            <Mic className={cn("w-5 h-5", textColor)} />
            <Image className={cn("w-5 h-5", textColor)} />
            <Heart className={cn("w-5 h-5", textColor)} />
          </div>
        </div>
      </div>
      {/* Edit Modal */}
      <EditMessageModal
        isOpen={!!editingMessage}
        onClose={() => setEditingMessage(null)}
        initialText={editingMessage?.text || ""}
        onSave={(newText) => {
          if (editingMessage) onUpdateMessage?.(editingMessage.id, newText);
        }}
      />
    </div>
  );
}
