import { useStudio } from "@/contexts/StudioContext";
import React, { useEffect } from "react";
import { useLocation, Outlet } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { MessageSquare, Share2, Bot, MessageCircle, GalleryVerticalEnd, AtSign, Phone } from "lucide-react";
import { ProfileModal } from "@/components/modals/ProfileModal";
import { TitleBar } from "@/components/layout/TitleBar";
import { isElectron } from "@/lib/electron-utils";
import { UpdateModal } from "@/components/modals/UpdateModal";
import { SupportModal } from "@/components/modals/SupportModal";
import { useUpdateChecker } from "@/hooks/useUpdateChecker";

const EDITOR_TABS = [
    { id: "chat", label: "Chat", path: "/app", icon: MessageSquare },
    { id: "ai-chat", label: "AI Chat", path: "/app/ai-chat", icon: Bot },
    { id: "social", label: "Social", path: "/app/social", icon: Share2 },
    { id: "comments", label: "Comments", path: "/app/comments", icon: MessageCircle },
    { id: "stories", label: "Stories", path: "/app/stories", icon: GalleryVerticalEnd },
    { id: "email", label: "Email", path: "/app/email", icon: AtSign },
    { id: "group-call", label: "Call", path: "/app/group-call", icon: Phone },
];

export const Layout = () => {
    const location = useLocation();
    const { setSupportModalOpen } = useStudio();
    useEffect(() => {
        const showSupport = () => setSupportModalOpen(true);
        window.addEventListener("veily:download", showSupport);
        return () => window.removeEventListener("veily:download", showSupport);
    }, [setSupportModalOpen]);
    
    const { updateAvailable, currentVersion, latestVersion, dismiss, releasesUrl } = useUpdateChecker();
    
    // Dynamic page title per route
    useEffect(() => {
        const tab = EDITOR_TABS.find(t => t.path === location.pathname);
        document.title = tab ? `${tab.label} | Veily` : 'Veily';
    }, [location.pathname]);

    return (
        <div className="app-shell h-screen bg-[#F9FAFB] flex flex-col font-sans overflow-hidden">
            {isElectron() && <TitleBar />}
            <ProfileModal />
            <SupportModal />
            <UpdateModal
                open={updateAvailable}
                onOpenChange={(open) => { if (!open) dismiss(); }}
                currentVersion={currentVersion}
                latestVersion={latestVersion}
                releasesUrl={releasesUrl}
            />
            <Navbar />

            <main className="min-h-0 flex-1 overflow-auto relative">
                <Outlet />
                
            </main>
        </div>
    );
};
