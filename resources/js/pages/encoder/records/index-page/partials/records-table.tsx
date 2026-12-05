import { Link } from '@inertiajs/react';
import { Film, Layers } from 'lucide-react';
import ClassificationBadge from '@/components/all/classification-badge';
import ProcessingStatusBadge from '@/components/all/processing-status-badge';
import ReviewStatusBadge from '@/components/all/review-status-badge';
import EmbargoBadge from '@/components/encoder/embargo-badge';
import { formatDate, formatTimestamp } from '@/lib/utilities';
import { show as showBatch } from '@/routes/batches';
import { show } from '@/routes/records';
import type { RecordListItem } from '@/types/records';
import RecordRowActions from './record-row-actions';

const HEAD_CELL = 'px-5 py-4 font-medium';

/**
 * The record list as a table on a white card: each video's thumbnail and
 * title with its accession number, project, batch and access flags, then
 * duration, statuses, encoder (admins), date and row actions.
 */
export default function RecordsTable({
    records,
    showCreator,
}: {
    records: RecordListItem[];
    showCreator: boolean;
}) {
    return (
        <div className="theme-butter overflow-x-auto rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
            <table className="w-full text-sm">
                <thead className="border-b border-pine-950/10 bg-pine-50 text-left text-xs text-pine-600">
                    <tr>
                        <th scope="col" className={HEAD_CELL}>
                            Video
                        </th>
                        <th scope="col" className={HEAD_CELL}>
                            Duration
                        </th>
                        <th scope="col" className={HEAD_CELL}>
                            Processing
                        </th>
                        <th scope="col" className={HEAD_CELL}>
                            Review
                        </th>
                        {showCreator && (
                            <th scope="col" className={HEAD_CELL}>
                                Encoder
                            </th>
                        )}
                        <th scope="col" className={HEAD_CELL}>
                            Added
                        </th>
                        <th scope="col" className="px-3 py-4">
                            <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-pine-950/10">
                    {records.map((record) => (
                        <tr
                            key={record.id}
                            className="group transition-colors hover:bg-pine-50/60"
                        >
                            <td className="max-w-xl px-5 py-4">
                                <div className="flex items-start gap-4">
                                    <Link
                                        href={show(record.id)}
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
                                    <div className="grid min-w-0 gap-1 pt-0.5">
                                        <Link
                                            href={show(record.id)}
                                            className="truncate font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                                        >
                                            {record.title}
                                        </Link>
                                        {(record.accession_number ||
                                            record.project) && (
                                            <p className="truncate text-xs text-pine-600">
                                                {record.accession_number && (
                                                    <span className="mr-2 font-mono text-pine-800">
                                                        {
                                                            record.accession_number
                                                        }
                                                    </span>
                                                )}
                                                {record.project}
                                                {record.series &&
                                                    ` › ${record.series}`}
                                            </p>
                                        )}
                                        {record.batch && (
                                            <Link
                                                href={showBatch(
                                                    record.batch.id,
                                                )}
                                                className="inline-flex w-fit items-center gap-1 text-xs text-pine-600 hover:text-pine-950 hover:underline"
                                            >
                                                <Layers
                                                    className="size-3"
                                                    aria-hidden
                                                />
                                                {record.batch.name}
                                            </Link>
                                        )}
                                        {(record.classification !==
                                            'unclassified' ||
                                            record.embargo_until) && (
                                            <span className="mt-0.5 flex flex-wrap gap-1.5">
                                                <ClassificationBadge
                                                    classification={
                                                        record.classification
                                                    }
                                                />
                                                {record.embargo_until && (
                                                    <EmbargoBadge
                                                        until={
                                                            record.embargo_until
                                                        }
                                                    />
                                                )}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </td>
                            <td className="px-5 py-4 text-pine-800 tabular-nums">
                                {record.duration !== null
                                    ? formatTimestamp(record.duration)
                                    : '—'}
                            </td>
                            <td className="px-5 py-4">
                                <ProcessingStatusBadge
                                    status={record.processing_status}
                                />
                            </td>
                            <td className="px-5 py-4">
                                <ReviewStatusBadge
                                    status={record.review_status}
                                />
                            </td>
                            {showCreator && (
                                <td className="px-5 py-4 text-pine-800">
                                    {record.creator ?? '—'}
                                </td>
                            )}
                            <td className="px-5 py-4 whitespace-nowrap text-pine-600">
                                {formatDate(record.created_at)}
                            </td>
                            <td className="px-3 py-4 text-right">
                                <RecordRowActions record={record} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
