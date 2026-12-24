import { pickScenario } from './scenarios';
import { createEditorDraft } from "./useEditorDraft";
import { v4 as uuidv4 } from 'uuid';
import { AppearanceSettings } from '@/types/chat';
import { toast } from 'sonner';
import { emailScenarios } from './scenarios/email';

export interface EmailParticipant {
    id: string;
    name: string;
    email: string;
    redactName: boolean;
    redactEmail: boolean;
}

export interface EmailEntry {
    id: string;
    fromParticipantId: string;
    dateTime: string;
    body: string;
}

export interface EmailState {
    subject: string;
    attachment: string;
    participants: EmailParticipant[];
    emails: EmailEntry[];
    provider: 'generic' | 'gmail' | 'outlook';
    appearance: AppearanceSettings;
}

function normalizeEmailDate(value: string) {
    if (/^\d{4}-/.test(value)) return value;
    const now = new Date();
    const absolute = value.match(/^(\w+) (\d+), (\d{4})/);
    if (absolute) {
        const month = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(absolute[1].slice(0, 3));
        now.setFullYear(+absolute[3], month, +absolute[2]);
    } else {
        const weekday = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(value.split(' ')[0]);
        const days = weekday >= 0 ? (now.getDay() - weekday + 7) % 7 :
            value.startsWith('Yesterday') ? 1 : Number(value.match(/^(\d+) days ago/)?.[1] ?? 0);
        now.setDate(now.getDate() - days);
    }
    const time = value.match(/(\d+):(\d+) (AM|PM)/);
    if (time) now.setHours(+time[1] % 12 + (time[3] === 'PM' ? 12 : 0), +time[2]);
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

const INITIAL_PARTICIPANTS: EmailParticipant[] = [
    {
        id: 'p1',
        name: 'Aditi Rao',
        email: 'aditi.rao@northstar.design',
        redactName: false,
        redactEmail: false,
    },
    {
        id: 'p2',
        name: 'Karan Mehta',
        email: 'karan.mehta@northstar.design',
        redactName: false,
        redactEmail: false,
    },
];

const INITIAL_EMAILS: EmailEntry[] = [
    {
        id: uuidv4(),
        fromParticipantId: 'p1',
        dateTime: '2026-08-31T10:15',
        body: 'Hi Karan,\n\nI added the changes from yesterday’s review to the attached PDF. The revised hero copy is on page 3, and the mobile navigation notes are on page 7.\n\nCould you confirm the launch date before our 3 PM sync? The **client pricing** section still needs final approval.\n\nThanks,\nAditi',
    },
];

const INITIAL_STATE: EmailState = {
    subject: 'Re: Homepage review notes',
    attachment: 'homepage-review-v3.pdf',
    participants: INITIAL_PARTICIPANTS,
    emails: INITIAL_EMAILS,
    provider: 'generic',
    appearance: {
        darkMode: false,
        showTimestamps: true,
        showStatus: true,
        use24HourFormat: false,
        showDeviceStatusBar: true,
        showDeviceFrame: true,
        statusBarTime: '9:41',
        batteryLevel: 100,
        transparentBackground: false,
        isTyping: false,
    },
};

const useDraft = createEditorDraft<EmailState>('Email');

export const useEmailState = () => {
    const [state, setState, studio] = useDraft(INITIAL_STATE);

    const setSubject = (subject: string) =>
        setState(prev => ({ ...prev, subject }));

    const setAttachment = (attachment: string) =>
        setState(prev => ({ ...prev, attachment }));

    const addParticipant = () => {
        const newP: EmailParticipant = {
            id: uuidv4(),
            name: 'New Person',
            email: 'newperson@example.com',
            redactName: false,
            redactEmail: false,
        };
        setState(prev => ({ ...prev, participants: [...prev.participants, newP] }));
    };

    const updateParticipant = (id: string, updates: Partial<EmailParticipant>) => {
        setState(prev => ({
            ...prev,
            participants: prev.participants.map(p => p.id === id ? { ...p, ...updates } : p),
        }));
    };

    const removeParticipant = (id: string) => {
        setState(prev => ({
            ...prev,
            participants: prev.participants.filter(p => p.id !== id),
            emails: prev.emails.filter(e => e.fromParticipantId !== id),
        }));
    };

    const addEmail = () => {
        const newEmail: EmailEntry = {
            id: uuidv4(),
            fromParticipantId: state.participants[0]?.id || '',
            dateTime: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16),
            body: 'Write your email body here...',
        };
        setState(prev => ({ ...prev, emails: [...prev.emails, newEmail] }));
    };

    const updateEmail = (id: string, updates: Partial<EmailEntry>) => {
        setState(prev => ({
            ...prev,
            emails: prev.emails.map(e => e.id === id ? { ...e, ...updates } : e),
        }));
    };

    const removeEmail = (id: string) => {
        setState(prev => ({ ...prev, emails: prev.emails.filter(e => e.id !== id) }));
    };

    const handleReset = () => setState(INITIAL_STATE);

    const loadTemplate = (template: Partial<EmailState>) => {
        setState(prev => ({
            ...prev,
            ...template,
            participants: template.participants || prev.participants,
            emails: template.emails?.map(e => ({ ...e, id: uuidv4(), dateTime: normalizeEmailDate(e.dateTime) })) || prev.emails,
        }));
    };

    const randomizeState = () => {
        const scenario = pickScenario(emailScenarios, s => s.subject === state.subject);
        
        setState(prev => ({
            ...prev,
            subject: scenario.subject,
            attachment: scenario.attachment,
            participants: scenario.participants,
            emails: scenario.emails.map(({ minutesAgo, ...e }) => {
                const date = new Date(Date.now() - minutesAgo * 60000);
                return { ...e, id: uuidv4(), dateTime: new Date(date.getTime() - date.getTimezoneOffset()*60000).toISOString().slice(0,16) };
            }),
        }));
        
        toast.success(`Randomized: ${scenario.name}`);
    };

    const setProvider = (provider: EmailState['provider']) =>
        setState(prev => ({ ...prev, provider }));

    const setAppearance = (updates: Partial<EmailState['appearance']>) => {
        setState(prev => ({ ...prev, appearance: { ...prev.appearance, ...updates } }));
    };

    return {
        studio,
        state,
        setSubject,
        setAttachment,
        setProvider,
        addParticipant,
        updateParticipant,
        removeParticipant,
        addEmail,
        updateEmail,
        removeEmail,
        handleReset,
        loadTemplate,
        randomizeState,
        setAppearance,
    };
};
