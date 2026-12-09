import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import type { VideoPicker } from '@/types/documents';
import type { Paginated } from '@/types/pagination';
import type { ProjectRecordItem } from '@/types/projects';
import ProjectVideoRow from './project-video-row';

/**
 * The videos filed under the project, newest first, on a white card: each
 * with a tick box (for an article or minutes), thumbnail, series, date and
 * statuses.
 */
export default function ProjectVideosSection({
    records,
    picker,
}: {
    records: Paginated<ProjectRecordItem>;
    picker: VideoPicker;
}) {
    const { selection } = picker;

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
                    {records.data.map((record) => {
                        const locked =
                            selection.wholeProject ||
                            (record.series_id !== null &&
                                selection.seriesIds.includes(record.series_id));

                        return (
                            <ProjectVideoRow
                                key={record.id}
                                record={record}
                                detail={record.series ?? 'No series'}
                                checked={
                                    locked ||
                                    selection.recordIds.includes(record.id)
                                }
                                locked={locked}
                                onCheckedChange={(checked) =>
                                    picker.setRecord(record.id, checked)
                                }
                            />
                        );
                    })}
                </ul>
            )}
            <SimplePagination page={records} />
        </section>
    );
}
