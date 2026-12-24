/* eslint-disable react-refresh/only-export-components -- provider and hook share one context */
import { createContext, useContext, useState, type ReactNode } from 'react';

function useStudioState() {
    const [fullName, setFullName] = useState(() => {
        try { return localStorage.getItem('veily_display_name') || 'Local User'; }
        catch { return 'Local User'; }
    });
    const [isProfileModalOpen, setProfileModalOpen] = useState(false);
    const [isDownloadModalOpen, setDownloadModalOpen] = useState(false);
    const [isSupportModalOpen, setSupportModalOpen] = useState(false);

    function updateProfile({full_name}: {full_name: string}) {
        const name = full_name.trim() || 'Local User';
        localStorage.setItem('veily_display_name', name);
        setFullName(name);
    }
    return {
        fullName, updateProfile, isProfileModalOpen, setProfileModalOpen,
        isDownloadModalOpen, setDownloadModalOpen, isSupportModalOpen, setSupportModalOpen,
    };
}

const StudioContext = createContext<ReturnType<typeof useStudioState> | null>(null);

export function StudioProvider({children}: {children: ReactNode}) {
    return <StudioContext.Provider value={useStudioState()}>{children}</StudioContext.Provider>;
}

export function useStudio() {
    const studio = useContext(StudioContext);
    if (!studio) throw new Error('Missing StudioProvider');
    return studio;
}
