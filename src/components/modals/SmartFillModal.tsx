import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Loader2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Platform } from "@/types/chat";
import { ParsedChat } from "@/lib/parsers";

interface SmartFillModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (data: ParsedChat) => void;
    platform: string;
}

export function SmartFillModal({ isOpen, onClose, onSuccess, platform }: SmartFillModalProps) {
    const [accessCode, setAccessCode] = useState("");
    const [prompt, setPrompt] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const examples: Record<string,string> = {
        social_post: 'A photo from the last train home',
        comment_thread: 'Friends reacting to a first marathon',
        email_thread: 'Rescheduling a Friday studio booking',
    };

    const handleGenerate = async () => {
        if (accessCode.trim() && !prompt.trim()) {
            toast.error("Please enter a scenario prompt first!");
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            // Enhanced prompt context based on platform
            let enhancedPrompt = prompt.trim() || "Sample conversation";
            if (platform === 'social_post') {
                enhancedPrompt = `[MODE: SOCIAL_POST] Generate a professional social media post with content, author, and metrics. Scenario: ${prompt}`;
            } else if (platform === 'comment_thread') {
                enhancedPrompt = `[MODE: COMMENT_THREAD] Generate a realistic thread of comments with names and profiles. Scenario: ${prompt}`;
            } else if (platform === 'email_thread') {
                enhancedPrompt = `[MODE: EMAIL_THREAD] Generate a professional email thread with subject and participants. Scenario: ${prompt}`;
            }

            const { generateSmartFill } = await import("@/lib/ai-utils");
            const data = await generateSmartFill(enhancedPrompt, platform, accessCode);
            onSuccess(data);
            onClose();
            setPrompt("");
            if (data.sample) toast.info("Offline sample loaded.");
            else toast.success("Content generated.");
        } catch (err: any) {
            const msg = err.message || "Failed to generate AI content.";
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="studio-modal sm:max-w-md" onOpenAutoFocus={e=>e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <span className="modal-icon"><Sparkles size={19}/></span>Smart Fill
                    </DialogTitle>
                    <DialogDescription className="sr-only">Generate content or load an offline sample.</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between items-center mb-1.5">
                            <label className="field-title" htmlFor="smart-prompt">Scenario</label>

                        </div>
                        <Textarea
                            maxLength={1700}
                            id="smart-prompt" placeholder={examples[platform] ?? "Two friends figuring out where to meet"}
                            className={cn(
                                "min-h-[120px] resize-none",
                                error && "border-red-500 focus-visible:ring-red-500"
                            )}
                            value={prompt}
                            onChange={(e) => {
                                setPrompt(e.target.value);
                                if (error) setError(null);
                            }}
                            disabled={isLoading}
                        />
                        {error && (
                            <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                                ⚠️ {error}
                            </p>
                        )}
                    </div>
                    <label className="block text-sm font-medium">Smart Fill access code
                        <input className="mt-1 block h-10 w-full rounded-lg border px-3" type="password" autoComplete="off" value={accessCode} onChange={e => setAccessCode(e.target.value)} placeholder="Optional"/>
                    </label>
                    <p className="text-xs text-slate-500">With a code, the server sends your prompt to the AI provider. Without one, you get an offline sample.</p>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleGenerate} 
                        disabled={isLoading || (!!accessCode.trim() && !prompt.trim())}
                        className="gap-2"
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Wand2 className="w-4 h-4" />
                        )}
                        {isLoading ? "Generating..." : error ? "Try Again" : accessCode.trim() ? "Generate" : "Load sample"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
