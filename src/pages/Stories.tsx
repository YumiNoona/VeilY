import React, { useRef, useState } from 'react';
import { useStoriesState } from '@/hooks/useStoriesState';
import { StoriesSidebar } from '@/components/StoriesSidebar';
import { StoriesPreview, StoriesPreviewRef } from '@/components/StoriesPreview';
import { EditorWorkspace } from '@/components/EditorWorkspace';
import { DeviceView } from '@/types/chat';
import { useStudio } from '@/contexts/StudioContext';
import { DownloadModal } from '@/components/modals/DownloadModal';

const Stories = () => {
    const {
        studio,
        state,
        setPlatform,
        setUsername,
        setTimeAgo,
        setVerified,
        setPostedAt,
        updateSlideImage,
        addSlide,
        removeSlide,
        setActiveSlide,
        loadTemplate,
        randomizeState,
        handleReset,
        setAppearance
    } = useStoriesState();

    const { setDownloadModalOpen } = useStudio();
    const deviceView: DeviceView = studio.design.device === 'desktop' ? 'desktop' : 'mobile';
    const previewRef = useRef<StoriesPreviewRef>(null);

    return (
    <>
      <EditorWorkspace
        sidebar={
          <StoriesSidebar
              state={state}
              setPlatform={setPlatform}
              setUsername={setUsername}
              setTimeAgo={setTimeAgo}
              setVerified={setVerified}
              setPostedAt={setPostedAt}
              setActiveSlide={setActiveSlide}
              updateSlideImage={updateSlideImage}
              addSlide={addSlide}
              removeSlide={removeSlide}
              onTemplateLoad={loadTemplate}
              onRandomize={randomizeState}
              handleReset={handleReset}
              setAppearance={setAppearance}
          />
        }
        activeView={deviceView}
        studio={studio}
        onDownload={() => setDownloadModalOpen(true)}
        onCopy={() => previewRef.current?.handleCopy()}

      >
        <StoriesPreview
            ref={previewRef}
            state={state}
            onSlideChange={setActiveSlide}
        />
      </EditorWorkspace>
      <DownloadModal getPreviewElement={() => previewRef.current?.getRef().current ?? null} />
    </>
  );
};

export default Stories;
