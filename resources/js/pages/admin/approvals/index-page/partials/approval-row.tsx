import { Link } from '@inertiajs/react';
import { Clock3, Film } from 'lucide-react';
import {
    formatDateTime,
    formatTimeAgo,
    formatTimestamp,
} from '@/lib/utilities';
import { show } from '@/routes/admin/approvals';
import type { ApprovalQueueItem } from '@/types/reviews';

/**
 * One submitted record in the queue: thumbnail with its running time, title
 * and accession number, where it is filed and who encoded it, when it was
 * submitted, and the way into the review page.
 */
export default function ApprovalRow({ record }: { record: ApprovalQueueItem }) {
    const filedUnder = [record.project, record.series]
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
                    {record.accession_number && (
                        <span className="mr-2 font-mono text-pine-800">
                            {record.accession_number}
                        </span>
                    )}
                    {filedUnder || 'Not filed under a project'}
                </p>
                {record.creator && (
                    <p className="text-xs text-pine-600">
                        Encoded by{' '}
                        <span className="font-medium text-pine-900">
                            {record.creator}
                        </span>
                    </p>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
                {record.submitted_at && (
                    <span
                        className="inline-flex items-center gap-1.5 rounded-full bg-butter-200 px-3 py-1 text-xs font-medium text-pine-900"
                        title={`Submitted ${formatDateTime(record.submitted_at)}`}
                    >
                        <Clock3 className="size-3.5" aria-hidden />
                        Submitted {formatTimeAgo(record.submitted_at)}
                    </span>
                )}
                <Link
                    href={show(record.id)}
                    className="inline-flex h-10 items-center rounded-full bg-pine-900 px-5 text-sm font-semibold text-white transition hover:bg-pine-700 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                    aria-label={`Review ${record.title}`}
                >
                    Review
                </Link>
            </div>
        </li>
    );
}
