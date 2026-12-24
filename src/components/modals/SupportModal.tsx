import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Copy, Check, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { useStudio } from '@/contexts/StudioContext';

interface SupportModalProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onOpenChange }) => {
  const { isSupportModalOpen, setSupportModalOpen } = useStudio();
  const open = isOpen ?? isSupportModalOpen;
  const setOpen = onOpenChange ?? setSupportModalOpen;
  const [isCopying, setIsCopying] = useState(false);
  const upiId = 'rushikeshingale2001@okicici';
  const handleCopy = async () => {
    setIsCopying(true);
    try {
      await navigator.clipboard.writeText(upiId);
      setTimeout(() => setIsCopying(false), 1500);
    } catch {
      toast.error("Select the UPI ID to copy it manually.");
      setIsCopying(false);
    }
  };


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="app-dialog sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold tracking-tight">
            <Heart className="w-5 h-5 text-rose-500 inline-block mr-1.5 -mt-0.5 fill-rose-500" />
            Support VeilY
          </DialogTitle>
          <DialogDescription className="text-center">
            Donate to help keep Veily free.
          </DialogDescription>
        </DialogHeader>

        <img src="/support.svg" alt="Scan to donate via UPI" className="mx-auto w-44 rounded-xl"/>
        <div className="flex items-center gap-2 rounded-xl bg-muted p-3 text-sm">
          <span className="min-w-0 flex-1 break-all select-all">{upiId}</span>
          <button className="flex items-center gap-1 p-1" onClick={handleCopy}>
            {isCopying ? <><Check size={16}/> Copied</> : <><Copy size={16}/> Copy</>}
          </button>
        </div>
        <button onClick={() => setOpen(false)} className="rounded-xl bg-primary p-3 text-sm font-semibold text-primary-foreground">Done</button>
      </DialogContent>
    </Dialog>
  );
};
