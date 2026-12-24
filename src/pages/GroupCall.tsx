import { DeviceStatusBar } from "@/components/DeviceStatusBar";
import React, { useState, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { EditorWorkspace } from '@/components/EditorWorkspace';
import { useGroupCallState } from "@/hooks/useGroupCallState";
import { GroupCallPreview } from "@/components/GroupCallPreview";
import { DeviceView, AppearanceSettings, ChatState, Person, Platform } from "@/types/chat";
import { useScreenshot } from "@/hooks/useScreenshot";
import { DownloadModal } from "@/components/modals/DownloadModal";
import { cn } from "@/lib/utils";
import { useStudio } from "@/contexts/StudioContext";

const defaultCallAppearance: AppearanceSettings = {
    darkMode: true,
    showDeviceStatusBar: true,
    showDeviceFrame: true,
    statusBarTime: '9:41',
    showTimestamps: true,
    showStatus: true,
    use24HourFormat: false,
    batteryLevel: 100,
    transparentBackground: false,
    isTyping: false,
};

export default function GroupCall() {
    const {
        studio,
        callState, 
        updatePlatform, 
        updateDuration, 
        addParticipant, 
        updateParticipant, 
        updateSettings,
        removeParticipant,
        resetCall,
        toggleSignal,
        toggleRecording
    } = useGroupCallState();

    const deviceView: DeviceView = studio.design.device === 'desktop' ? 'desktop' : 'mobile';
    const { setDownloadModalOpen } = useStudio();
    const previewRef = useRef<HTMLDivElement>(null);
    const { copyScreenshot } = useScreenshot(previewRef);

    const appearance = callState.appearance ?? defaultCallAppearance;
    const setAppearance = (appearance: AppearanceSettings) => updateSettings({ appearance });

    const mockChatState: ChatState = {
        platform: callState.platform as Platform,
        chatType: 'direct',
        people: [],
        messages: [],
        appearance,
    };

  return (
    <>
      <EditorWorkspace
        sidebar={
          <Sidebar
              chatState={mockChatState}
              mode="call"
              onPlatformChange={(p) => updatePlatform(p as any)}
              onAppearanceChange={setAppearance}
              callState={callState}
              onCallUpdateDuration={updateDuration}
              onCallAddParticipant={addParticipant}
              onCallUpdateParticipant={updateParticipant}
              onCallUpdateSettings={updateSettings}
              onCallRemoveParticipant={removeParticipant}
              onCallToggleSignal={toggleSignal}
              onCallToggleRecording={toggleRecording}
              // Chat props (no-ops)
              onChatTypeChange={() => {}}
              onAddMessage={() => {}}
              onRemoveMessage={() => {}}
              onUpdatePerson={() => {}}
              onUpdateMessage={() => {}}
              onAddPerson={() => {}}
              onRemovePerson={() => {}}
              onReset={() => {
                  resetCall();
                  setAppearance(defaultCallAppearance);

              }}
          />
        }
        activeView={deviceView}
        studio={studio}
        concept={studio.design.device === 'android' && callState.platform === 'facetime'}
        onDownload={() => setDownloadModalOpen(true)}
        onCopy={copyScreenshot}
      >
        <div
            ref={previewRef}
            data-export-root data-static-preview
            data-export-theme={appearance.darkMode ? "dark" : "light"}
            className={cn(
                "call-preview flex flex-col overflow-hidden shadow-2xl",
                deviceView === 'mobile' && appearance.showDeviceFrame ? "rounded-[40px] border-[8px] border-black bg-black" : "rounded-xl",
                deviceView === 'desktop'
                    ? 'w-[880px] h-[560px]'
                    : 'w-[375px] h-[760px]'
            )}
        >
            {deviceView === "mobile" && appearance.showDeviceStatusBar && <DeviceStatusBar android={studio.design.device === "android"} appearance={{...appearance,darkMode:true}}/>}
            <div className="min-h-0 flex-1">
            <GroupCallPreview
                state={callState}
                deviceView={deviceView}
                appearance={appearance}
            />
            </div>
        </div>
      </EditorWorkspace>
      <DownloadModal previewRef={previewRef} />
    </>
  );
}
