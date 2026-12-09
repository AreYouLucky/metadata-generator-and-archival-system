import { Link } from '@inertiajs/react';
import { Film } from 'lucide-react';
import ProcessingStatusBadge from '@/components/all/processing-status-badge';
import ReviewStatusBadge from '@/components/all/review-status-badge';
import { Checkbox } from '@/components/ui/checkbox';
import { formatDate } from '@/lib/utilities';
import { cn } from '@/lib/utils';
import { show as showRecord } from '@/routes/records';
import type { SeriesRecordItem } from '@/types/projects';

type Props = {
    record: SeriesRecordItem;
    /** Shown before the date, e.g. the series name in the flat list. */
    detail?: string;
    /** Ticked for a document (directly, or through its series or the whole project). */
    checked: boolean;
    /** Ticked through its series or the whole project, so it can't be unticked here. */
    locked: boolean;
    onCheckedChange: (checked: boolean) => void;
};

/**
 * One video on the project page: a tick box (processed videos only, for an
 * article or minutes), thumbnail, title, date and statuses. Links to its
 * workspace when the person may open it; another encoder's processed video
 * is listed for picking only. Used by the Videos list and each open series.
 */
export default function ProjectVideoRow({
    record,
    detail,
    checked,
    locked,
    onCheckedChange,
}: Props) {
    const isProcessed = record.processing_status === 'ready';
    const thumbnail = record.thumbnail ? (
        <img
            src={record.thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
        />
    ) : (
        <span className="flex size-full items-center justify-center bg-linear-to-br from-pine-700 to-pine-950">
            <Film className="size-5 text-butter-200/60" aria-hidden />
        </span>
    );
    const thumbnailClass =
        'relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-pine-950 ring-1 ring-pine-950/10 transition group-hover:ring-pine-700/50';

    return (
        <li
            className={cn(
                'group flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 transition-colors hover:bg-pine-50/60',
                checked && 'bg-butter-100/60 hover:bg-butter-100',
            )}
        >
            <Checkbox
                checked={checked}
                disabled={!isProcessed || locked}
                onCheckedChange={(value) => onCheckedChange(value === true)}
                aria-label={`Use “${record.title}” in a document`}
                title={
                    isProcessed
                        ? undefined
                        : 'Only processed videos can be used in a document'
                }
                className="size-5 border-pine-950/30 data-[state=checked]:border-pine-800 data-[state=checked]:bg-pine-800"
            />
            {record.can_open ? (
                <Link
                    href={showRecord(record.id)}
                    tabIndex={-1}
                    aria-hidden
                    className={thumbnailClass}
                >
                    {thumbnail}
                </Link>
            ) : (
                <span className={thumbnailClass}>{thumbnail}</span>
            )}
            <div className="grid min-w-0 flex-1 gap-1">
                {record.can_open ? (
                    <Link
                        href={showRecord(record.id)}
                        className="truncate font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                    >
                        {record.title}
                    </Link>
                ) : (
                    <span className="truncate font-semibold text-pine-950">
                        {record.title}
                    </span>
                )}
                <p className="truncate text-xs text-pine-600">
                    {detail !== undefined && `${detail} · `}
                    {formatDate(record.created_at)}
                    {!record.can_open && ' · Uploaded by another encoder'}
                </p>
            </div>
            <div className="flex gap-2">
                <ProcessingStatusBadge status={record.processing_status} />
                <ReviewStatusBadge status={record.review_status} />
            </div>
        </li>
    );
}
