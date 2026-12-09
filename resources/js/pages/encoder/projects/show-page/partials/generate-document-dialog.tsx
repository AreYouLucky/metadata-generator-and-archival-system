import { router } from '@inertiajs/react';
import { ClipboardList, Newspaper } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useCreateDocument } from '@/hooks/use-documents';
import { getErrorMessage } from '@/lib/utilities';
import { cn } from '@/lib/utils';
import { index as documentsIndex } from '@/routes/documents';
import type { DocumentKind, VideoSelection } from '@/types/documents';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId: string;
    selection: VideoSelection;
};

const KINDS: {
    kind: DocumentKind;
    label: string;
    explanation: string;
    icon: typeof Newspaper;
}[] = [
    {
        kind: 'article',
        label: 'Article',
        explanation:
            'A news story: headline, lead, quotes and photos from the event.',
        icon: Newspaper,
    },
    {
        kind: 'minutes',
        label: 'Minutes',
        explanation:
            'The record of a meeting: attendance, discussion, resolutions and action items.',
        icon: ClipboardList,
    },
];

/**
 * "Article or minutes?" for the ticked videos, with optional notes for the
 * writer. The document is written in the background; this goes to the
 * documents list, where it appears at once.
 */
export default function GenerateDocumentDialog({
    open,
    onOpenChange,
    projectId,
    selection,
}: Props) {
    const [kind, setKind] = useState<DocumentKind>('article');
    const [instructions, setInstructions] = useState('');
    const createDocument = useCreateDocument();

    const submit = () =>
        createDocument.mutate(
            { kind, projectId, selection, instructions },
            {
                onSuccess: () => {
                    toast.success(
                        kind === 'article'
                            ? 'Writing your article. It will be ready in a minute.'
                            : 'Writing the minutes. They will be ready in a minute.',
                    );
                    router.visit(documentsIndex());
                },
                onError: (error) => toast.error(getErrorMessage(error)),
            },
        );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="theme-butter max-h-[90svh] overflow-y-auto bg-white sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle className="font-display text-3xl leading-none font-extrabold uppercase">
                        What should we write?
                    </DialogTitle>
                    <DialogDescription>
                        Written from the chosen videos’ transcripts, summaries,
                        quotes and key frames. You can edit everything after.
                    </DialogDescription>
                </DialogHeader>

                <div
                    role="radiogroup"
                    aria-label="Document type"
                    className="grid gap-3 sm:grid-cols-2"
                >
                    {KINDS.map(
                        ({ kind: option, label, explanation, icon: Icon }) => (
                            <button
                                key={option}
                                type="button"
                                role="radio"
                                aria-checked={kind === option}
                                onClick={() => setKind(option)}
                                className={cn(
                                    'grid gap-2 rounded-xl border-2 p-4 text-left transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                    kind === option
                                        ? 'border-pine-800 bg-pine-50'
                                        : 'border-pine-950/10 hover:border-pine-950/30',
                                )}
                            >
                                <Icon
                                    className={cn(
                                        'size-6',
                                        kind === option
                                            ? 'text-pine-800'
                                            : 'text-pine-500',
                                    )}
                                    aria-hidden
                                />
                                <span className="font-semibold text-pine-950">
                                    {label}
                                </span>
                                <span className="text-sm leading-snug text-pine-700">
                                    {explanation}
                                </span>
                            </button>
                        ),
                    )}
                </div>

                <label className="grid gap-2 text-sm font-medium text-pine-950">
                    Notes for the writer (optional)
                    <Textarea
                        value={instructions}
                        onChange={(event) =>
                            setInstructions(event.target.value)
                        }
                        maxLength={2000}
                        rows={3}
                        placeholder="e.g. Focus on the resolutions. Write in Filipino. Keep it under 500 words."
                    />
                </label>

                <DialogFooter>
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="inline-flex h-11 items-center rounded-full px-5 text-sm font-medium text-pine-700 transition hover:bg-pine-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={submit}
                        disabled={createDocument.isPending}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-pine-900 px-6 text-sm font-semibold text-white transition hover:bg-pine-800 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60"
                    >
                        {createDocument.isPending && (
                            <Spinner className="size-4" />
                        )}
                        {kind === 'article' ? 'Write article' : 'Write minutes'}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
