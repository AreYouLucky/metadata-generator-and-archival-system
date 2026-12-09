import { Link } from '@inertiajs/react';
import { Upload } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { useSeriesRecords } from '@/hooks/use-projects';
import { create as newRecord } from '@/routes/records';
import type { VideoPicker } from '@/types/documents';
import ProjectVideoRow from './project-video-row';

type Props = {
    projectId: string;
    seriesId: string;
    /** Only an open series loads its videos. */
    open: boolean;
    picker: VideoPicker;
};

const CARD_BUTTON =
    'inline-flex items-center gap-2 rounded-full border border-pine-950/20 font-semibold text-pine-900 transition hover:border-pine-900 hover:bg-pine-900 hover:text-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50';

/**
 * The videos inside one open series, ten at a time, with "Show more" and an
 * upload shortcut filed under this series.
 */
export default function SeriesVideoList({
    projectId,
    seriesId,
    open,
    picker,
}: Props) {
    const query = useSeriesRecords(seriesId, open);
    const records = query.data?.pages.flatMap((page) => page.data) ?? [];
    const { selection } = picker;
    const locked =
        selection.wholeProject || selection.seriesIds.includes(seriesId);

    return (
        <div className="border-t border-pine-950/10 bg-pine-50/40">
            {query.isPending ? (
                <p className="flex items-center gap-2 px-5 py-6 text-sm text-pine-600">
                    <Spinner className="size-4" />
                    Loading videos…
                </p>
            ) : query.isError ? (
                <p className="px-5 py-6 text-sm text-destructive">
                    Couldn’t load the videos.{' '}
                    <button
                        type="button"
                        onClick={() => void query.refetch()}
                        className="font-semibold underline underline-offset-4"
                    >
                        Try again
                    </button>
                </p>
            ) : records.length === 0 ? (
                <p className="px-5 py-6 text-sm text-pine-600">
                    No videos in this series yet.
                </p>
            ) : (
                <ul className="divide-y divide-pine-950/10">
                    {records.map((record) => (
                        <ProjectVideoRow
                            key={record.id}
                            record={record}
                            checked={
                                locked ||
                                selection.recordIds.includes(record.id)
                            }
                            locked={locked}
                            onCheckedChange={(checked) =>
                                picker.setRecord(record.id, checked)
                            }
                        />
                    ))}
                </ul>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t border-pine-950/10 px-5 py-4">
                {query.hasNextPage && (
                    <button
                        type="button"
                        onClick={() => void query.fetchNextPage()}
                        disabled={query.isFetchingNextPage}
                        className={`${CARD_BUTTON} h-9 px-4 text-xs`}
                    >
                        {query.isFetchingNextPage && (
                            <Spinner className="size-3.5" />
                        )}
                        Show more
                    </button>
                )}
                <Link
                    href={newRecord({
                        query: { project: projectId, series: seriesId },
                    })}
                    className={`${CARD_BUTTON} h-9 px-4 text-xs`}
                >
                    <Upload className="size-3.5" aria-hidden />
                    Upload to this series
                </Link>
            </div>
        </div>
    );
}
