import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SocialPostSidebar } from '@/components/SocialPostSidebar';
import { SocialPostPreview, SocialPostPreviewRef } from '@/components/SocialPostPreview';
import { EditorWorkspace } from '@/components/EditorWorkspace';
import { SocialPlatform, useSocialPostState } from '@/hooks/useSocialPostState';
import { DeviceView } from '@/types/chat';
import { useStudio } from '@/contexts/StudioContext';
import { DownloadModal } from '@/components/modals/DownloadModal';

const SocialPost = () => {
    const {
        studio,
        state,
        setPlatform,
        setAuthor,
        setContent,
        setMetrics,
        setConfig,
        setThreadItems,
        loadTemplate,
        randomizeState,
        handleResetState
    } = useSocialPostState();

    const { setDownloadModalOpen } = useStudio();
    const [searchParams] = useSearchParams();
    const requestedPlatform = searchParams.get('platform');

    useEffect(() => {
        const supportedPlatforms: SocialPlatform[] = ['twitter', 'instagram', 'linkedin', 'facebook', 'reddit'];
        if (requestedPlatform && supportedPlatforms.includes(requestedPlatform as SocialPlatform)) {
            setPlatform(requestedPlatform as SocialPlatform);
        }
    }, [requestedPlatform, setPlatform]);
    const deviceView: DeviceView = studio.design.device === 'desktop' ? 'desktop' : 'mobile';
    const previewRef = useRef<SocialPostPreviewRef>(null);

    return (
    <>
      <EditorWorkspace
        sidebar={
          <SocialPostSidebar
              state={state}
              setPlatform={setPlatform}
              setAuthor={setAuthor}
              setContent={setContent}
              setMetrics={setMetrics}
              setConfig={setConfig}
              setThreadItems={setThreadItems}
              loadTemplate={loadTemplate}
              randomizeState={randomizeState}
              handleResetState={handleResetState}
          />
        }
        activeView={deviceView}
        studio={studio}
        onDownload={() => setDownloadModalOpen(true)}
        onCopy={() => previewRef.current?.handleCopy()}

      >
        <SocialPostPreview ref={previewRef} state={state} />
      </EditorWorkspace>
      <DownloadModal getPreviewElement={() => previewRef.current?.getRef().current ?? null} />
    </>
  );
};

export default SocialPost;
