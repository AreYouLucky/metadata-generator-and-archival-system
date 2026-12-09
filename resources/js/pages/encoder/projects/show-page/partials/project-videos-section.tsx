import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import type { Paginated } from '@/types/pagination';
import type { ProjectRecordItem } from '@/types/projects';
import ProjectVideoRow from './project-video-row';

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
                        <ProjectVideoRow
                            key={record.id}
                            record={record}
                            detail={record.series ?? 'No series'}
                        />
                    ))}
                </ul>
            )}
            <SimplePagination page={records} />
        </section>
    );
}
