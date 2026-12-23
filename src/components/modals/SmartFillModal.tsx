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

    const getPlaceholder = () => {
        if (platform === 'social_post') return "e.g., A viral tech news post about a new AI discovery, with high engagement metrics.";
        if (platform === 'comment_thread') return "e.g., A supportive thread of comments for a marathon runner, with diverse profile names.";
        if (platform === 'email_thread') return "e.g., A professional project kickoff email with a polite and inviting tone.";
        return "e.g., A funny argument between roommates about whose turn it is to do the dishes, with lots of emojis.";
    };

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            toast.error("Please enter a scenario prompt first!");
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            // Enhanced prompt context based on platform
            let enhancedPrompt = prompt;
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
            if (data.sample) toast.info("AI unavailable. Loaded a local sample instead.");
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
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-500" />
                        AI Smart Fill
                    </DialogTitle>
                    <DialogDescription>
                        {platform === 'email_thread' ? "Describe your email's goal and let AI write the thread for you." :
                         platform === 'social_post' ? "Describe your post topic and let AI craft the perfect caption." :
                         platform === 'comment_thread' ? "Describe the vibe and let AI generate realistic feedback." :
                         "Describe a scenario and let AI generate the entire conversation for you instantly."}
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-4">
                    <div>
                        <div className="flex justify-between items-center mb-1.5">
                            <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                {platform === 'email_thread' ? "Email Scenario" :
                                 platform === 'social_post' ? "Post Scenario" :
                                 platform === 'comment_thread' ? "Comment Vibe" :
                                 "Conversation Scenario"}
                            </label>

                        </div>
                        <Textarea
                            maxLength={1700}
                            placeholder={getPlaceholder()}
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
                        <input className="mt-1 block h-10 w-full rounded-lg border px-3" type="password" autoComplete="off" value={accessCode} onChange={e => setAccessCode(e.target.value)} placeholder="Optional · provided by site owner"/>
                    </label>
                    <p className="text-xs text-slate-500">With a code, your prompt goes to the server and its AI provider. Leave blank for a fixed offline sample.</p>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleGenerate} 
                        disabled={isLoading || !prompt.trim()}
                        className={cn(
                            "bg-purple-600 hover:bg-purple-700 text-white gap-2",
                        )}
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Wand2 className="w-4 h-4" />
                        )}
                        {isLoading ? "Generating..." : error ? "Try Again" : accessCode.trim() ? "Generate" : "Load local sample"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
