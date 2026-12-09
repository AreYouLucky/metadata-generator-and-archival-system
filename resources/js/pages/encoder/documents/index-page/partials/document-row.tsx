import { Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ClipboardList,
    Newspaper,
    RotateCw,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { useDeleteDocument, useRetryDocument } from '@/hooks/use-documents';
import { formatTimeAgo, getErrorMessage } from '@/lib/utilities';
import { show } from '@/routes/documents';
import type { DocumentListItem } from '@/types/documents';

type Props = {
    document: DocumentListItem;
};

/**
 * One article or minutes: what it is, its title and first lines, where it
 * came from, and its state (being written, failed with "Try again", or
 * ready to open). Deleting asks once more.
 */
export default function DocumentRow({ document }: Props) {
    const [confirming, setConfirming] = useState(false);
    const retry = useRetryDocument();
    const remove = useDeleteDocument();
    const Icon = document.kind === 'article' ? Newspaper : ClipboardList;
    const isReady = document.status === 'ready';

    const reload = () => router.reload({ only: ['documents'] });

    return (
        <li className="flex flex-wrap items-start gap-x-5 gap-y-3 px-5 py-5 transition-colors hover:bg-pine-50/60">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-pine-900 text-butter-200">
                <Icon className="size-5" aria-hidden />
            </span>
            <div className="grid min-w-0 flex-1 gap-1.5">
                <p className="text-xs font-semibold tracking-wide text-pine-600 uppercase">
                    {document.kind === 'article' ? 'Article' : 'Minutes'}
                    {document.project && ` · ${document.project.title}`}
                    {` · ${document.records_count} ${document.records_count === 1 ? 'video' : 'videos'}`}
                </p>
                {isReady ? (
                    <Link
                        href={show(document.id)}
                        className="text-lg leading-snug font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                    >
                        {document.title}
                    </Link>
                ) : (
                    <p className="text-lg leading-snug font-semibold text-pine-950">
                        {document.title}
                    </p>
                )}
                {document.status === 'generating' && (
                    <p className="flex items-center gap-2 text-sm text-pine-700">
                        <Spinner className="size-4" />
                        The AI is writing this from the videos’ transcripts and
                        metadata…
                    </p>
                )}
                {document.status === 'failed' && (
                    <p className="flex items-start gap-2 text-sm text-destructive">
                        <AlertCircle
                            className="mt-0.5 size-4 shrink-0"
                            aria-hidden
                        />
                        {document.error ?? 'Writing failed.'}
                    </p>
                )}
                {isReady && document.excerpt && (
                    <p className="line-clamp-2 text-sm leading-relaxed text-pine-700">
                        {document.excerpt}
                    </p>
                )}
                <p className="text-xs text-pine-500">
                    {document.author && `${document.author} · `}
                    Updated {formatTimeAgo(document.updated_at)}
                </p>
            </div>
            <div className="flex items-center gap-2">
                {document.status === 'failed' && (
                    <button
                        type="button"
                        disabled={retry.isPending}
                        onClick={() =>
                            retry.mutate(document.id, {
                                onSuccess: reload,
                                onError: (error) =>
                                    toast.error(getErrorMessage(error)),
                            })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-pine-950/20 px-4 text-xs font-semibold text-pine-900 transition hover:border-pine-900 hover:bg-pine-900 hover:text-white disabled:opacity-50"
                    >
                        <RotateCw className="size-3.5" aria-hidden />
                        Try again
                    </button>
                )}
                {document.status !== 'generating' &&
                    (confirming ? (
                        <>
                            <button
                                type="button"
                                disabled={remove.isPending}
                                onClick={() =>
                                    remove.mutate(document.id, {
                                        onSuccess: () => {
                                            toast.success(
                                                `Deleted ${document.title}.`,
                                            );
                                            reload();
                                        },
                                        onError: (error) =>
                                            toast.error(getErrorMessage(error)),
                                    })
                                }
                                className="inline-flex h-9 items-center rounded-full bg-destructive px-4 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
                            >
                                Delete for good
                            </button>
                            <button
                                type="button"
                                onClick={() => setConfirming(false)}
                                className="inline-flex h-9 items-center rounded-full px-3 text-xs font-medium text-pine-700 hover:bg-pine-50"
                            >
                                Keep
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setConfirming(true)}
                            aria-label={`Delete ${document.title}`}
                            className="inline-flex size-9 items-center justify-center rounded-full text-pine-600 transition hover:bg-destructive/10 hover:text-destructive"
                        >
                            <Trash2 className="size-4" aria-hidden />
                        </button>
                    ))}
            </div>
        </li>
    );
}
