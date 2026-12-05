import { Link } from '@inertiajs/react';
import { Film } from 'lucide-react';
import ProcessingStatusBadge from '@/components/all/processing-status-badge';
import ReviewStatusBadge from '@/components/all/review-status-badge';
import SimplePagination from '@/components/all/simple-pagination';
import { formatDate, formatNumber } from '@/lib/utilities';
import { show as showRecord } from '@/routes/records';
import type { Paginated } from '@/types/pagination';
import type { ProjectRecordItem } from '@/types/projects';

/**
 * The videos filed under the project, newest first, on a white card: each
 * with its thumbnail, series, date and statuses.
 */
export default function ProjectVideosSection({
    records,
}: {
    records: Paginated<ProjectRecordItem>;
}) {
    return (
        <section aria-labelledby="records-heading" className="grid gap-6">
            <h2
                id="records-heading"
                className="border-b border-white/15 pb-5 font-display text-4xl leading-none font-extrabold uppercase"
            >
                Videos
                <span className="ml-3 font-sans text-base font-medium text-butter-200 tabular-nums">
                    {formatNumber(records.total)}
                </span>
            </h2>

            {records.data.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/20 p-8 text-center text-sm text-pine-200/80">
                    No videos filed here yet.
                </p>
            ) : (
                <ul className="theme-butter divide-y divide-pine-950/10 overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                    {records.data.map((record) => (
                        <li
                            key={record.id}
                            className="group flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 transition-colors hover:bg-pine-50/60"
                        >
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
                                    {record.series ?? 'No series'} ·{' '}
                                    {formatDate(record.created_at)}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <ProcessingStatusBadge
                                    status={record.processing_status}
                                />
                                <ReviewStatusBadge
                                    status={record.review_status}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            <SimplePagination page={records} />
        </section>
    );
}
