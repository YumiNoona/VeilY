import React, { useEffect, useRef, useState } from 'react';
import { useCommentState } from '@/hooks/useCommentState';
import { CommentsSidebar } from '@/components/CommentsSidebar';
import { CommentsPreview, CommentsPreviewRef } from '@/components/CommentsPreview';
import { EditorWorkspace } from '@/components/EditorWorkspace';
import { DeviceView } from '@/types/chat';
import { useStudio } from '@/contexts/StudioContext';
import { DownloadModal } from '@/components/modals/DownloadModal';

const Comments = () => {
    const {
        studio,
        state,
        setPlatform,
        setConfig,
        addProfile,
        updateProfile,
        removeProfile,
        addComment,
        updateComment,
        deleteComment,
        handleResetState,
        loadTemplate,
        randomizeState,
    } = useCommentState();

    const { setDownloadModalOpen } = useStudio();

    // Set document title
    useEffect(() => {
        document.title = 'Veily | Comments Generator';
    }, []);

    const deviceView: DeviceView = studio.design.device === 'desktop' ? 'desktop' : 'mobile';
    const previewRef = useRef<CommentsPreviewRef>(null);

    return (
    <>
      <EditorWorkspace
        sidebar={
          <CommentsSidebar
              state={state}
              setPlatform={setPlatform}
              setConfig={setConfig}
              addProfile={addProfile}
              updateProfile={updateProfile}
              removeProfile={removeProfile}
              addComment={addComment}
              updateComment={updateComment}
              deleteComment={deleteComment}
              onReset={handleResetState}
              onTemplateLoad={loadTemplate}
              onRandomize={randomizeState}
          />
        }
        activeView={deviceView}
        studio={studio}
        onDownload={() => setDownloadModalOpen(true)}
        onCopy={() => previewRef.current?.handleCopy()}

      >
        <CommentsPreview ref={previewRef} state={state} />
      </EditorWorkspace>
      <DownloadModal getPreviewElement={() => previewRef.current?.getRef().current ?? null} />
    </>
  );
};

export default Comments;
