import { useDevice } from './StudioCanvas';
import React, { useRef } from 'react';
import type { EmailParticipant, EmailState } from '@/hooks/useEmailState';
import { cn } from '@/lib/utils';
import { ChevronLeft, Archive, ArrowLeft, ChevronDown, ExternalLink, FolderInput, Forward, Mail, MoreHorizontal, MoreVertical, OctagonAlert, Paperclip, Printer, Reply, ReplyAll, Star, Trash2, User, X } from 'lucide-react';
import { Watermark } from '@/components/Watermark';
import { exportAsImage, copyToClipboard } from '@/lib/export-utils';
import { toast } from 'sonner';


interface EmailPreviewProps {
    state: EmailState;
}

export interface EmailPreviewRef {
    handleDownload: () => Promise<void>;
    handleCopy: () => Promise<void>;
    getRef: () => React.RefObject<HTMLDivElement>;
}

const Redaction = ({ length }: { length: number }) => (
    <span aria-label="Redacted" className="inline-block h-[1em] max-w-full rounded-sm bg-black align-middle"
        style={{ width: Math.max(30, length * 7) }} />
);

const RedactedText = ({ text }: { text: string }) => (
    <>{text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('**') && part.endsWith('**')
            ? <Redaction key={i} length={part.length - 4} />
            : part
    )}</>
);

const EmailCard = ({ state }: { state: EmailState }) => {
    const { appearance, participants, emails, provider } = state;
    const device = useDevice();
    const mobile = device !== "desktop";
    const gmail = provider === 'gmail';
    const generic = provider === 'generic';
    const dark = appearance.darkMode;
    const muted = dark ? 'text-zinc-400' : 'text-[#5f6368]';
    const formatter = new Intl.DateTimeFormat('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
        hour12: !appearance.use24HourFormat,
    });
    const date = (value: string) => {
        const time = new Date(value);
        return appearance.showTimestamps && Number.isFinite(time.getTime()) ? formatter.format(time) : '';
    };
    const bodyStyle = {
        fontSize: appearance.fontSize && ({ xs: 12, sm: 14, base: 16, lg: 18 })[appearance.fontSize],
        fontFamily: appearance.fontFamily && ({
            sans: 'Arial, sans-serif', serif: 'Georgia, serif', mono: 'monospace',
        })[appearance.fontFamily],
    };
    const contact = (person: EmailParticipant, showAddress = true) => (
        <>
            {person.redactName ? <Redaction length={person.name.length} /> : person.name}
            {showAddress && <span className="font-normal"> {person.redactEmail
                ? <Redaction length={person.email.length} />
                : <>&lt;{person.email}&gt;</>}</span>}
        </>
    );
    const attachment = state.attachment && <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-lg border border-current/20 px-3 py-2 text-[13px]">
        <Paperclip size={16} className="shrink-0" /><span><RedactedText text={state.attachment} /></span>
    </div>;
    const subject = <RedactedText text={state.subject} />;

    return (
        <article className={cn('rounded-xl [overflow-wrap:anywhere]', mobile ? device === 'ios' ? 'w-[375px]' : 'w-[392px]' : 'w-[640px]',
            dark ? 'text-zinc-100' : 'text-[#202124]',
            !appearance.transparentBackground && (dark ? 'bg-[#202124]' : 'bg-white'),
            mobile ? 'p-4' : generic ? 'p-10' : 'p-5')}
            style={{ fontFamily: generic ? 'Georgia, serif' : gmail ? 'Roboto, Arial, sans-serif' : '"Segoe UI", sans-serif' }}>
            {!generic && <>
                {mobile && <div className={cn("mb-6 flex items-center gap-5", !gmail && "text-[#0f6cbd]")}>
                    {device === "ios" ? <ChevronLeft size={24}/> : <ArrowLeft size={22}/>}
                    <span className="flex-1"/><Archive size={20}/><Trash2 size={20}/><Mail size={20}/>
                    {device === "ios" ? <MoreHorizontal/> : <MoreVertical/>}
                </div>}
                {gmail && !mobile && <div className={cn('mb-6 flex items-center gap-5', muted)}>
                    <ArrowLeft size={19} /><Archive size={18} /><OctagonAlert size={18} /><Trash2 size={18} />
                    <span className="h-5 border-l border-current opacity-30" />
                    <Mail size={18} /><FolderInput size={18} /><MoreVertical size={18} />
                </div>}
                <div className={cn('flex items-start gap-3 pb-4', !gmail && 'border-b border-current/20')}>
                    <h1 className={cn('min-w-0 flex-1 text-[22px] leading-7', !gmail && 'font-semibold')}>
                        {subject}
                        {gmail && <span className={cn('ml-3 inline-flex items-center gap-1 rounded px-1 text-xs align-middle', dark ? 'bg-zinc-700' : 'bg-[#e0e0e0]')}>Inbox <X size={11} /></span>}
                    </h1>
                    {gmail && mobile && <Star size={20}/>}
                    {gmail && !mobile && <><Printer size={18} /><ExternalLink size={18} /></>}
                </div>
            </>}
            {emails.map((email, index) => {
                const sender = participants.find(p => p.id === email.fromParticipantId) ?? participants[0];
                const recipients = participants.filter(p => p.id !== sender?.id);
                const to = recipients.map((person, i) => (
                    <React.Fragment key={person.id}>{i > 0 && ', '}{contact(person, !gmail)}</React.Fragment>
                ));
                return (
                    <section key={email.id} className={cn('py-4', index > 0 && 'border-t border-current/20')}>
                        {generic ? (
                            <div className="mb-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-b-2 border-current pb-4 text-[15px]">
                                <strong>From</strong><span>{sender && contact(sender)}</span>
                                <strong>To</strong><span>{to}</span>
                                {!index && <><strong>Subject</strong><span>{subject}</span></>}
                                {date(email.dateTime) && <><strong>Date</strong><span>{date(email.dateTime)}</span></>}
                                {!index && state.attachment && <><strong>Attachment</strong><u><RedactedText text={state.attachment} /></u></>}
                            </div>
                        ) : (
                            <header className="mb-4 flex items-start gap-3">
                                <div className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg text-white', gmail ? 'bg-[#7e57c2]' : 'bg-[#0f6cbd]')}>
                                    {sender && !sender.redactName ? sender.name.charAt(0).toUpperCase() : <User size={19} />}
                                </div>
                                <div className="min-w-0 flex-1 text-sm">
                                    <strong>{sender && contact(sender)}</strong>
                                    <div className={cn('mt-0.5 text-xs', muted)}>{gmail ? 'to ' : 'To  '}{to}
                                        {gmail && <ChevronDown size={12} className="ml-1 inline" />}
                                    </div>
                                    {(!gmail || mobile) && <div className={cn('mt-1 text-xs', muted)}>{date(email.dateTime)}</div>}
                                </div>
                                <div className={cn('flex items-center gap-3', muted)}>
                                    {gmail && !mobile && <><span className="text-xs">{date(email.dateTime)}</span><Star size={17} /></>}
                                    <Reply size={18} />
                                    {mobile ? <MoreHorizontal size={18}/> : gmail ? <MoreVertical size={18} /> : <><ReplyAll size={18} /><Forward size={18} className="text-[#0f6cbd]" /><MoreHorizontal size={18} /></>}
                                </div>
                            </header>
                        )}
                        <div className={cn('whitespace-pre-wrap leading-[1.5]', gmail && !mobile && 'ml-[52px] text-[14px]', !generic && !gmail && 'text-[15px]')} style={bodyStyle}>
                            <RedactedText text={email.body} />
                        </div>
                        {!generic && !index && <div className={gmail && !mobile ? 'ml-[52px]' : ''}>{attachment}</div>}
                    </section>
                );
            })}
            {!emails.length && generic && <h1>{subject}</h1>}
            {!generic && <div className={cn('mt-3 flex gap-2 text-sm font-medium', gmail && !mobile && 'ml-[52px]')}>
                {['Reply', 'Forward'].map((label, i) => <div key={label} className={cn('flex items-center gap-2 border border-current/40 px-4 py-2', gmail ? 'rounded-full' : 'rounded')}>
                    {i ? <Forward size={16} /> : <Reply size={16} />}{label}
                </div>)}
            </div>}
        </article>
    );
};

export const EmailPreview = React.forwardRef<EmailPreviewRef, EmailPreviewProps>(({ state }, ref) => {
    const device = useDevice();
    const captureRef = useRef<HTMLDivElement>(null);

    React.useImperativeHandle(ref, () => ({
        handleDownload: async () => {
            if (!captureRef.current) return;
            try {
                const saved = await exportAsImage(captureRef.current, {
                    scale: 2,
                    filename: `veily-email-${Date.now()}.png`
                });
                if (saved) toast.success("Mockup downloaded!");
            } catch (err) {
                toast.error("Download failed");
            }
        },
        handleCopy: async () => {
            if (!captureRef.current) return;
            try {
                const success = await copyToClipboard(captureRef.current, 2);
                if (success) toast.success("Copied to clipboard!");
                else toast.error("Failed to copy image");
            } catch (err) {
                toast.error("Copy failed");
            }
        },
        getRef: () => captureRef
    }));

    return (
        <div ref={captureRef} data-export-root data-export-theme={state.appearance.darkMode ? "dark" : "light"} className={device === "desktop" ? "p-4" : ""}>
            <div className="relative">
                <EmailCard state={state} />
                <Watermark isDark={state.appearance.darkMode} />
            </div>
        </div>
    );
});
