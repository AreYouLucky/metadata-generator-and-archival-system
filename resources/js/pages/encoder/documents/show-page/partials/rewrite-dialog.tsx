import { AlertCircle, RotateCw, Sparkles } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

type Props = {
    open: boolean;
    /** The menu entry chosen, e.g. "Tone: formal". */
    label: string;
    original: string;
    suggestion: string | null;
    error: string | null;
    isWorking: boolean;
    onReplace: () => void;
    onRetry: () => void;
    onClose: () => void;
};

/**
 * The AI's version of the highlighted text next to the original: replace the
 * highlight with it, ask again, or keep the original. Nothing in the
 * document changes until "Replace".
 */
export default function RewriteDialog({
    open,
    label,
    original,
    suggestion,
    error,
    isWorking,
    onReplace,
    onRetry,
    onClose,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent className="theme-butter max-h-[90svh] overflow-y-auto bg-white sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 font-display text-3xl leading-none font-extrabold uppercase">
                        <Sparkles
                            className="size-6 text-pine-700"
                            aria-hidden
                        />
                        {label}
                    </DialogTitle>
                    <DialogDescription>
                        Check the new version before it replaces your text.
                        Facts, names and quotes are kept as they were.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 md:grid-cols-2">
                    <section className="grid content-start gap-2">
                        <h3 className="text-xs font-semibold tracking-wide text-pine-600 uppercase">
                            Your text
                        </h3>
                        <p className="max-h-80 overflow-y-auto rounded-lg border border-pine-950/10 bg-pine-50/50 p-3 text-sm leading-relaxed whitespace-pre-line text-pine-800">
                            {original}
                        </p>
                    </section>
                    <section
                        className="grid content-start gap-2"
                        aria-live="polite"
                    >
                        <h3 className="text-xs font-semibold tracking-wide text-pine-600 uppercase">
                            New version
                        </h3>
                        {isWorking ? (
                            <div className="grid gap-2 rounded-lg border border-pine-950/10 p-3">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-11/12" />
                                <Skeleton className="h-4 w-4/5" />
                                <Skeleton className="h-4 w-2/3" />
                            </div>
                        ) : error ? (
                            <p className="flex items-start gap-2 rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
                                <AlertCircle
                                    className="mt-0.5 size-4 shrink-0"
                                    aria-hidden
                                />
                                {error}
                            </p>
                        ) : (
                            <p className="max-h-80 overflow-y-auto rounded-lg border-2 border-pine-700/40 p-3 text-sm leading-relaxed whitespace-pre-line text-pine-950">
                                {suggestion}
                            </p>
                        )}
                    </section>
                </div>

                <DialogFooter>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex h-11 items-center rounded-full px-5 text-sm font-medium text-pine-700 transition hover:bg-pine-50"
                    >
                        Keep mine
                    </button>
                    <button
                        type="button"
                        onClick={onRetry}
                        disabled={isWorking}
                        className="inline-flex h-11 items-center gap-2 rounded-full border border-pine-950/20 px-5 text-sm font-semibold text-pine-900 transition hover:border-pine-900 disabled:opacity-50"
                    >
                        <RotateCw className="size-4" aria-hidden />
                        Try again
                    </button>
                    <button
                        type="button"
                        onClick={onReplace}
                        disabled={isWorking || suggestion === null}
                        className="inline-flex h-11 items-center rounded-full bg-pine-900 px-6 text-sm font-semibold text-white transition hover:bg-pine-800 disabled:opacity-50"
                    >
                        Replace
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
