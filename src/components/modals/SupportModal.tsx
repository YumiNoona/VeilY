import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Copy, Check, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { useStudio } from '@/contexts/StudioContext';

import '@fontsource-variable/sora/index.css';
import './support.css';

interface SupportModalProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onOpenChange }) => {
  const { isSupportModalOpen, setSupportModalOpen } = useStudio();
  const open = isOpen ?? isSupportModalOpen;
  const setOpen = onOpenChange ?? setSupportModalOpen;
  const [copied, setCopied] = useState(false);
  const upiId = 'rushikeshingale2001@okicici';
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
    } catch {
      toast.error("Select the UPI ID to copy it manually.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="support-card">
        <DialogHeader>
          <div className="support-heart"><Heart size={25} fill="currentColor"/></div>
          <DialogTitle>Support Veily</DialogTitle>
          <DialogDescription>Help keep Veily free. Scan with any UPI app or copy the ID below.</DialogDescription>
        </DialogHeader>
        <img src="/support.svg" alt="Scan to donate via UPI" width="184" height="184"/>
        <div className="support-id">
          <span>{upiId}</span>
          <button onClick={handleCopy} aria-live="polite">
            {copied ? <><Check size={16}/> Copied</> : <><Copy size={16}/> Copy</>}
          </button>
        </div>
        <button onClick={() => setOpen(false)} className="support-done">Done</button>
      </DialogContent>
    </Dialog>
  );
};
