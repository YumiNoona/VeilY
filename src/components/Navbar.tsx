import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Logo } from "./Logo";
import {
    MessagesSquare,
    LayoutGrid,
    Sparkles,
    MessageCircleMore,
    User as UserIcon,
    LogOut,
    CircleDashed,
    Mail,
    Video,
    ChevronDown,
    Sun, Moon, Heart
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";

export const Navbar = () => {
    const [night, setNight] = useState(() => document.documentElement.dataset.theme === 'dark');
    const toggleTheme = () => {
        const theme = night ? 'light' : 'dark';
        document.documentElement.dataset.theme = theme;
        setNight(!night);
        try { localStorage.setItem('veily-theme', theme); } catch { /* Private browsing */ }
    };
    const location = useLocation();
    const { 
        user, 
        signOut, 
        setProfileModalOpen,
        setAuthModalOpen,
        setSupportModalOpen,
        fullName,
        avatarUrl 
    } = useAuth();

    const tabs = [
        { id: "chat", label: "Chat", path: "/app", icon: MessagesSquare },
        { id: "ai-chat", label: "AI Chat", path: "/app/ai-chat", icon: Sparkles },
        { id: "social", label: "Social", path: "/app/social", icon: LayoutGrid },
        { id: "comments", label: "Comments", path: "/app/comments", icon: MessageCircleMore },
        { id: "stories", label: "Stories", path: "/app/stories", icon: CircleDashed },
        { id: "email", label: "Email", path: "/app/email", icon: Mail },
        { id: "group-call", label: "Call", path: "/app/group-call", icon: Video },
    ];

    const activeIndex = tabs.findIndex(t => t.path === location.pathname);
    const activeTab = tabs[activeIndex] || tabs[0];

    const navRef = useRef<HTMLDivElement>(null);
    const tabRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
    const animationFrameRef = useRef<number>();
    const hasMeasuredRef = useRef(false);
    const [animatePill, setAnimatePill] = useState(false);
    const [pill, setPill] = useState({ left: 0, width: 0, visible: false });

    const setTabRef = (id: string, element: HTMLAnchorElement | null) => {
        if (element) tabRefs.current.set(id, element);
        else tabRefs.current.delete(id);
    };

    useLayoutEffect(() => {
        const measurePill = () => {
            const container = navRef.current;
            const tab = tabRefs.current.get(activeTab.id);
            if (!container || !tab) return;

            const containerRect = container.getBoundingClientRect();
            const tabRect = tab.getBoundingClientRect();
            const nextPill = {
                left: tabRect.left - containerRect.left,
                width: tabRect.width,
                visible: true,
            };

            setPill(current => (
                current.left === nextPill.left &&
                current.width === nextPill.width &&
                current.visible
                    ? current
                    : nextPill
            ));

            if (!hasMeasuredRef.current) {
                hasMeasuredRef.current = true;
                animationFrameRef.current = window.requestAnimationFrame(() => setAnimatePill(true));
            }
        };

        measurePill();

        const resizeObserver = new ResizeObserver(measurePill);
        if (navRef.current) resizeObserver.observe(navRef.current);
        tabRefs.current.forEach(tab => resizeObserver.observe(tab));

        window.addEventListener('resize', measurePill);

        let cancelled = false;
        document.fonts?.ready.then(() => {
            if (!cancelled) measurePill();
        });

        return () => {
            cancelled = true;
            resizeObserver.disconnect();
            window.removeEventListener('resize', measurePill);
        };
    }, [activeTab.id]);

    useLayoutEffect(() => () => {
        if (animationFrameRef.current !== undefined) {
            window.cancelAnimationFrame(animationFrameRef.current);
        }
    }, []);

    const userInitial = (fullName || user?.email || 'U').charAt(0).toUpperCase();
    const ActiveIcon = activeTab.icon;

    const isTauriApp = typeof window !== 'undefined' && !!window.__TAURI_INTERNALS__;

    return (
        <nav
            className={cn(
                "h-14 sm:h-16 border-b border-border px-2 sm:px-5 flex items-center sticky top-0 z-50 shrink-0",
                isTauriApp ? "bg-white" : "bg-white/80 backdrop-blur-md"
            )}
        >
            {/* LEFT: Logo */}
            <div className="flex items-center shrink-0">
                <Link to="/" aria-label="Veily home">
                    <Logo />
                </Link>
            </div>

            {/* DRAG SPACER */}
            <div
                {...(isTauriApp ? { 'data-tauri-drag-region': true } : {})}
                className="flex-1 min-w-1 h-full"
            />
            
            {/* MIDDLE: Navigation Tabs */}
            <div className="hidden xl:flex justify-center shrink-0">
                <div ref={navRef} className="relative flex items-center gap-1 bg-muted/30 p-1 rounded-full border border-border/50">
                    <div
                        aria-hidden="true"
                        className={cn(
                            "absolute inset-y-1 left-0 rounded-full bg-primary shadow-sm",
                            animatePill
                                ? "transition-[transform,width,opacity] duration-300 ease-springy"
                                : "transition-none"
                        )}
                        style={{
                            width: `${pill.width}px`,
                            transform: `translate3d(${pill.left}px, 0, 0)`,
                            opacity: pill.visible ? 1 : 0,
                        }}
                    />
                    {tabs.map((tab) => {
                        const isActive = location.pathname === tab.path;
                        const Icon = tab.icon;
                        return (
                            <Link
                                key={tab.id}
                                aria-current={isActive ? "page" : undefined}
                                ref={(element) => setTabRef(tab.id, element)}
                                to={tab.path}
                                className={cn(
                                    "relative z-10 flex items-center gap-2 whitespace-nowrap px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors duration-200",
                                    isActive
                                        ? "text-primary-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <Icon className="w-3.5 h-3.5" />
                                {tab.label}
                            </Link>
                        );
                    })}
                </div>
            </div>

            <div className="xl:hidden shrink-0">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-2 rounded-full border-border/70 bg-white px-3 text-[13px] font-semibold shadow-sm"
                            aria-label={`Switch editor, current editor is ${activeTab.label}`}
                        >
                            <ActiveIcon className="h-4 w-4" />
                            <span className="hidden min-[450px]:inline">{activeTab.label}</span>
                            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="center" className="w-48 rounded-xl p-1">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = location.pathname === tab.path;
                            return (
                                <DropdownMenuItem key={tab.id} asChild className="rounded-lg p-0">
                                    <Link
                                        to={tab.path}
                                        className={cn(
                                            "flex w-full items-center gap-3 px-3 py-2.5 text-sm",
                                            isActive && "bg-muted font-semibold"
                                        )}
                                    >
                                        <Icon className="h-4 w-4" />
                                        <span>{tab.label}</span>
                                    </Link>
                                </DropdownMenuItem>
                            );
                        })}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* DRAG SPACER */}
            <div
                {...(isTauriApp ? { 'data-tauri-drag-region': true } : {})}
                className="flex-1 min-w-1 h-full"
            />

            {/* RIGHT: User Actions */}
            <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSupportModalOpen(true)}
                    className="h-9 rounded-full border-rose-200 bg-rose-50 px-2 sm:px-3 text-rose-600 shadow-sm hover:border-rose-300 hover:bg-rose-100 hover:text-rose-700"
                    aria-label="Support Veily"
                >
                    <Heart className="h-4 w-4 fill-current" />
                    <span className="hidden xl:inline">Donate</span>
                </Button>
                <Button type="button" variant="outline" size="icon" className="h-9 w-9 rounded-full"
                    aria-label="Dark theme" aria-pressed={night} title={night ? 'Use light theme' : 'Use dark theme'}
                    onClick={toggleTheme}>
                    {night ? <Sun size={17}/> : <Moon size={17}/>}
                </Button>
                {!user ? (
                    <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setAuthModalOpen(true)}
                        className="text-[13px] font-bold h-9 px-2 sm:px-4 rounded-full hover:bg-muted"
                    >
                        Sign In
                    </Button>
                ) : (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button aria-label="Account menu" className="outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full transition-all duration-200 group">
                                <Avatar className="w-9 h-9 border border-border shadow-sm group-hover:opacity-90 transition relative overflow-hidden">
                                    <AvatarImage src={avatarUrl || undefined} />
                                    <AvatarFallback className="bg-muted text-muted-foreground font-bold">
                                        {userInitial}
                                    </AvatarFallback>
                                </Avatar>
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 mt-1 p-1 rounded-xl shadow-xl border-border/40">
                            <DropdownMenuLabel className="px-3 py-2">
                                <div className="flex flex-col space-y-0.5">
                                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground opacity-60">Account</p>
                                    <p className="text-sm font-bold truncate text-zinc-950">{fullName || user.email}</p>
                                    {fullName && <p className="text-xs text-muted-foreground truncate font-medium">{user.email}</p>}
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                                onClick={() => setProfileModalOpen(true)}
                                className="rounded-lg py-2 cursor-pointer"
                            >
                                <UserIcon className="mr-2 h-4 w-4 text-primary" />
                                <span className="font-medium">Profile Settings</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                                onClick={() => signOut()}
                                className="text-red-600 focus:text-red-600 focus:bg-red-50 rounded-lg py-2 cursor-pointer"
                            >
                                <LogOut className="mr-2 h-4 w-4" />
                                <span className="font-medium">Log Out</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </nav>
    );
};
