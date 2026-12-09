import { AlertCircle, RotateCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    status: 'generating' | 'failed';
    error: string | null;
    isRetrying: boolean;
    onRetry: () => void;
};

/**
 * Instead of the editor while the AI writes (a pulsing page), or after it
 * failed (the reason and "Try again").
 */
export default function DocumentWritingState({
    status,
    error,
    isRetrying,
    onRetry,
}: Props) {
    if (status === 'failed') {
        return (
            <div className="theme-butter grid justify-items-start gap-4 rounded-2xl border border-pine-950/10 bg-white p-8 text-pine-950">
                <p className="flex items-start gap-2 text-destructive">
                    <AlertCircle
                        className="mt-0.5 size-5 shrink-0"
                        aria-hidden
                    />
                    {error ?? 'Writing the document failed.'}
                </p>
                <button
                    type="button"
                    onClick={onRetry}
                    disabled={isRetrying}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-pine-900 px-5 text-sm font-semibold text-white transition hover:bg-pine-800 disabled:opacity-60"
                >
                    {isRetrying ? (
                        <Spinner className="size-4" />
                    ) : (
                        <RotateCw className="size-4" aria-hidden />
                    )}
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="theme-butter grid gap-4 rounded-2xl border border-pine-950/10 bg-white p-8 text-pine-950">
            <p className="flex items-center gap-2 text-sm text-pine-700">
                <Spinner className="size-4" />
                The AI is writing this from the videos’ transcripts and
                metadata. It usually takes under a minute.
            </p>
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="aspect-video w-full max-w-lg" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
        </div>
    );
}
