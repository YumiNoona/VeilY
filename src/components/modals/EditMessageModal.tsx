import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Edit2, Save, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface EditMessageModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (newText: string) => void;
    initialText: string;
}

export function EditMessageModal({ isOpen, onClose, onSave, initialText }: EditMessageModalProps) {
    const [text, setText] = useState(initialText);

    useEffect(() => {
        if (isOpen) setText(initialText);
    }, [isOpen, initialText]);

    const handleSave = () => {
        onSave(text);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="studio-modal sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-[17px] font-semibold">
                        <div className="p-1.5 rounded-full bg-blue-500/10">
                            <Edit2 className="w-4 h-4 text-blue-400" />
                        </div>
                        Edit message
                    </DialogTitle>
                    <DialogDescription className="sr-only">Change the text of this chat message.</DialogDescription>
                </DialogHeader>

                <div>
                    <Textarea
                        className="min-h-[120px] bg-background text-foreground resize-y rounded-xl"
                        aria-label="Message text" value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Type your message here..."
                        autoFocus
                    />
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button 
                        variant="ghost" 
                        onClick={onClose}
                        className="text-muted-foreground rounded-xl px-6"
                    >
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleSave}
                        className="rounded-xl px-6 flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" />
                        Save changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
