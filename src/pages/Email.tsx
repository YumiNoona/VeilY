import React, { useRef, useState } from 'react';
import { useEmailState } from '@/hooks/useEmailState';
import { EmailSidebar } from '@/components/EmailSidebar';
import { EmailPreview, EmailPreviewRef } from '@/components/EmailPreview';
import { EditorWorkspace } from '@/components/EditorWorkspace';
import { DeviceView } from '@/types/chat';
import { useStudio } from '@/contexts/StudioContext';
import { DownloadModal } from '@/components/modals/DownloadModal';

const Email = () => {
    const {
        studio,
        state,
        setSubject,
        setAttachment,
        updateParticipant,
        setProvider,
        addParticipant,
        removeParticipant,
        updateEmail,
        addEmail,
        removeEmail,
        handleReset,
        loadTemplate,
        randomizeState,
        setAppearance
    } = useEmailState();

    const { setDownloadModalOpen } = useStudio();
    const deviceView: DeviceView = studio.design.device === 'desktop' ? 'desktop' : 'mobile';
    const previewRef = useRef<EmailPreviewRef>(null);

    return (
    <>
      <EditorWorkspace
        sidebar={
          <EmailSidebar
              state={state}
              setSubject={setSubject}
              setAttachment={setAttachment}
              setProvider={setProvider}
              updateParticipant={updateParticipant}
              addParticipant={addParticipant}
              removeParticipant={removeParticipant}
              updateEmail={updateEmail}
              addEmail={addEmail}
              removeEmail={removeEmail}
              handleReset={handleReset}
              onTemplateLoad={loadTemplate}
              onRandomize={randomizeState}
              setAppearance={setAppearance}
          />
        }
        activeView={deviceView}
        studio={studio}
        onDownload={() => setDownloadModalOpen(true)}
        onCopy={() => previewRef.current?.handleCopy()}

      >
        <EmailPreview ref={previewRef} state={state} />
      </EditorWorkspace>
      <DownloadModal getPreviewElement={() => previewRef.current?.getRef().current ?? null} />
    </>
  );
};

export default Email;
