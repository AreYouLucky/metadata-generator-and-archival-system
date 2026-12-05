import { Link } from '@inertiajs/react';
import { Clock3, Film } from 'lucide-react';
import ProcessingStatusBadge from '@/components/all/processing-status-badge';
import { formatDate, formatTimeAgo, formatTimestamp } from '@/lib/utilities';
import { show } from '@/routes/records';
import type { PendingReviewItem } from '@/types/reviews';

type Props = {
    record: PendingReviewItem;
    showCreator: boolean;
};

/**
 * One video waiting for an admin: thumbnail with its running time, title,
 * where it is filed, and how long ago it was submitted.
 */
export default function ReviewRow({ record, showCreator }: Props) {
    const filedUnder = [
        record.project,
        record.series,
        showCreator && record.creator,
    ]
        .filter(Boolean)
        .join(' › ');

    return (
        <li className="group flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 transition-colors hover:bg-pine-50/60">
            <Link
                href={show(record.id)}
                tabIndex={-1}
                aria-hidden
                className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-pine-950 ring-1 ring-pine-950/10 transition group-hover:ring-pine-700/50"
            >
                {record.thumbnail ? (
                    <img
                        src={record.thumbnail}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                    />
                ) : (
                    <span className="flex size-full items-center justify-center bg-linear-to-br from-pine-700 to-pine-950">
                        <Film
                            className="size-5 text-butter-200/60"
                            aria-hidden
                        />
                    </span>
                )}
                {record.duration !== null && (
                    <span className="absolute right-1.5 bottom-1.5 rounded bg-pine-950/85 px-1.5 py-0.5 text-[0.65rem] font-medium text-white tabular-nums">
                        {formatTimestamp(record.duration)}
                    </span>
                )}
            </Link>

            <div className="grid min-w-0 flex-1 gap-1">
                <Link
                    href={show(record.id)}
                    className="truncate font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                >
                    {record.title}
                </Link>
                <p className="truncate text-xs text-pine-600">
                    {filedUnder || 'Not filed under a project'}
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {record.processing_status !== 'ready' && (
                    <ProcessingStatusBadge status={record.processing_status} />
                )}
                {record.submitted_at && (
                    <span
                        className="inline-flex items-center gap-1.5 rounded-full bg-butter-200 px-3 py-1 text-xs font-medium text-pine-900"
                        title={`Submitted ${formatDate(record.submitted_at)}`}
                    >
                        <Clock3 className="size-3.5" aria-hidden />
                        Submitted {formatTimeAgo(record.submitted_at)}
                    </span>
                )}
            </div>
        </li>
    );
}
