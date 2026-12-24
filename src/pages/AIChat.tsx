import { useState, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ChatPreview } from "@/components/ChatPreview";
import { EditorWorkspace } from '@/components/EditorWorkspace';
import { useChatState } from "@/hooks/useChatState";
import { useScreenshot } from "@/hooks/useScreenshot";
import { ChatState, DeviceView } from "@/types/chat";
import { useStudio } from "@/contexts/StudioContext";
import { DownloadModal } from "@/components/modals/DownloadModal";

const AI_CHAT_DEFAULT_STATE: ChatState = {
  platform: 'claude',
  chatType: 'direct',
  people: [
    { id: 'friend', name: 'You', isOnline: true },
    { id: 'user', name: 'Claude', isOnline: true },
  ],
  messages: [
    { id: 'ai-default-1', text: "can you help me word a note for the neighbours? our piano is getting delivered on saturday", senderId: 'friend', timestamp: new Date(Date.now() - 240000), isOwn: true },
    { id: 'ai-default-2', text: "Sure. Will the movers need the lift or block the stairs? That’s probably the detail your neighbours will want first.", senderId: 'user', timestamp: new Date(Date.now() - 180000), isOwn: false },
    { id: 'ai-default-3', text: "stairs, just for 20 mins around 10. we’re in 3B", senderId: 'friend', timestamp: new Date(Date.now() - 120000), isOwn: true },
    { id: 'ai-default-4', text: "Hi everyone, we’re having a piano delivered to 3B around 10 on Saturday morning. The movers will need about 20 minutes on the stairs. If you need to get through, give us a shout and we’ll make room. Thanks for bearing with us!", senderId: 'user', timestamp: new Date(Date.now() - 60000), isOwn: false },
  ],
  appearance: {
    darkMode: false,
    showTimestamps: true,
    showStatus: true,
    use24HourFormat: false,
    showDeviceStatusBar: true,
    showDeviceFrame: false,
    statusBarTime: '9:41',
    batteryLevel: 100,
    transparentBackground: false,
    isTyping: false,
  },
  aiModel: 'Claude Opus 5',
};

const AIChat = () => {
  const {
    studio,
    chatState,
    handlePlatformChange,
    handleChatTypeChange,
    handleAddMessage,
    handleRemoveMessage,
    handleUpdatePerson,
    handleAddPerson,
    handleRemovePerson,
    handleUpdateMessage,
    handleAppearanceChange,
    handleAiModelChange,
    handleReorderMessages,
    handleResetState,
    handleLoadTemplate,
    handleBulkDataImport,
    handleSmartFill,
    randomizeState,
  } = useChatState('aiChatState', AI_CHAT_DEFAULT_STATE);

  const { setDownloadModalOpen } = useStudio();

  const deviceView: DeviceView = studio.design.device === 'desktop' ? 'desktop' : 'mobile';
  const [isAnimating, setIsAnimating] = useState(false);
  const chatPreviewRef = useRef<HTMLDivElement>(null);
  const { copyScreenshot } = useScreenshot(chatPreviewRef);

  const activePerson = chatState.people.find(p => p.id === 'user') || null;

  return (
    <>
      <EditorWorkspace
        sidebar={
          <Sidebar
            chatState={chatState}
            mode="ai"
            onPlatformChange={handlePlatformChange}
            onChatTypeChange={handleChatTypeChange}
            onAddMessage={handleAddMessage}
            onRemoveMessage={handleRemoveMessage}
            onUpdatePerson={handleUpdatePerson}
            onUpdateMessage={handleUpdateMessage}
            onAddPerson={handleAddPerson}
            onRemovePerson={handleRemovePerson}
            onAppearanceChange={handleAppearanceChange}
            onAiModelChange={handleAiModelChange}
            onReorderMessages={handleReorderMessages}
            onReset={handleResetState}
            onTemplateLoad={handleLoadTemplate}
            onRandomize={randomizeState}
            onBulkImport={handleBulkDataImport}
            onSmartFill={handleSmartFill}
          />
        }
        activeView={deviceView}
        studio={studio}
        onDownload={() => setDownloadModalOpen(true)}
        onCopy={copyScreenshot}
        isAnimating={isAnimating}
        onToggleAnimation={() => setIsAnimating(!isAnimating)}
      >
        <ChatPreview
          design={studio.design}
          ref={chatPreviewRef}
          platform={chatState.platform}
          messages={chatState.messages}
          people={chatState.people}
          activePerson={activePerson}
          chatType={chatState.chatType}
          deviceView={deviceView}
          appearance={chatState.appearance}
          aiModel={chatState.aiModel}
          onAiModelChange={handleAiModelChange}
          onUpdateMessage={handleUpdateMessage}
          onRemoveMessage={handleRemoveMessage}
          onUpdatePerson={handleUpdatePerson}
          onUpdateAppearance={handleAppearanceChange}
          isAnimating={isAnimating}
          onAnimationComplete={() => setIsAnimating(false)}
        />
      </EditorWorkspace>
      <DownloadModal previewRef={chatPreviewRef} onPrepareVideo={() => setIsAnimating(true)} />
    </>
  );
};

export default AIChat;
