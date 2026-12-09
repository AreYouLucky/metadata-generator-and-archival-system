import { Link } from '@inertiajs/react';
import { Film } from 'lucide-react';
import ProcessingStatusBadge from '@/components/all/processing-status-badge';
import ReviewStatusBadge from '@/components/all/review-status-badge';
import { formatDate } from '@/lib/utilities';
import { show as showRecord } from '@/routes/records';
import type { SeriesRecordItem } from '@/types/projects';

type Props = {
    record: SeriesRecordItem;
    /** Shown before the date, e.g. the series name in the flat list. */
    detail?: string;
};

/**
 * One video on the project page: thumbnail, title, date and statuses, linking
 * to its workspace. Used by the Videos list and inside each open series.
 */
export default function ProjectVideoRow({ record, detail }: Props) {
    return (
        <li className="group flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 transition-colors hover:bg-pine-50/60">
            <Link
                href={showRecord(record.id)}
                tabIndex={-1}
                aria-hidden
                className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-pine-950 ring-1 ring-pine-950/10 transition group-hover:ring-pine-700/50"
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
            </Link>
            <div className="grid min-w-0 flex-1 gap-1">
                <Link
                    href={showRecord(record.id)}
                    className="truncate font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                >
                    {record.title}
                </Link>
                <p className="truncate text-xs text-pine-600">
                    {detail !== undefined && `${detail} · `}
                    {formatDate(record.created_at)}
                </p>
            </div>
            <div className="flex gap-2">
                <ProcessingStatusBadge status={record.processing_status} />
                <ReviewStatusBadge status={record.review_status} />
            </div>
        </li>
    );
}
