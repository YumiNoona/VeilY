import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { ChatPreview } from "@/components/ChatPreview";
import { EditorWorkspace } from '@/components/EditorWorkspace';
import { useChatState } from "@/hooks/useChatState";
import { useScreenshot } from "@/hooks/useScreenshot";
import { DeviceView } from "@/types/chat";
import { useStudio } from "@/contexts/StudioContext";
import { DownloadModal } from "@/components/modals/DownloadModal";

import { isChatPlatform } from '@/lib/platform-capabilities';

const Index = () => {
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
    handleReorderMessages,
    handleResetState,
    handleLoadTemplate,
    handleBulkDataImport,
    handleSmartFill,
    randomizeState,
  } = useChatState('chatState');

  // Ensure standard chat defaults to WhatsApp if an AI platform was previously stored
  useEffect(() => {
    const aiPlatforms = ['chatgpt', 'claude', 'gemini', 'grok'];
    if (aiPlatforms.includes(chatState.platform)) {
      handlePlatformChange('whatsapp');
    }
  }, [chatState.platform, handlePlatformChange]);

  // Set platform from URL param on first load
  const [searchParams] = useSearchParams();
  useEffect(() => {
    const platformParam = searchParams.get('platform');
    if (platformParam) {
      if (isChatPlatform(platformParam)) {
        handlePlatformChange(platformParam);
      }
    }
  }, [handlePlatformChange, searchParams]);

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
            onPlatformChange={handlePlatformChange}
            onChatTypeChange={handleChatTypeChange}
            onAddMessage={handleAddMessage}
            onRemoveMessage={handleRemoveMessage}
            onUpdatePerson={handleUpdatePerson}
            onUpdateMessage={handleUpdateMessage}
            onAddPerson={handleAddPerson}
            onRemovePerson={handleRemovePerson}
            onAppearanceChange={handleAppearanceChange}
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
        concept={studio.design.device === 'android' && chatState.platform === 'imessage'}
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

export default Index;
