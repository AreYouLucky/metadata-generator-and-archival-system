import { Link, router } from '@inertiajs/react';
import { CalendarDays, ListPlus, Upload } from 'lucide-react';
import { toast } from 'sonner';
import ProjectFormDialog from '@/components/encoder/project-form-dialog';
import { useCreateSeries } from '@/hooks/use-projects';
import { formatDateRange, formatNumber, formatPlace } from '@/lib/utilities';
import { create as newRecord } from '@/routes/records';
import type { ProjectDetail, ProjectSeriesItem } from '@/types/projects';

type Props = {
    project: ProjectDetail;
    series: ProjectSeriesItem[];
};

const CARD_BUTTON =
    'inline-flex items-center gap-2 rounded-full border border-pine-950/20 font-semibold text-pine-900 transition hover:border-pine-900 hover:bg-pine-900 hover:text-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

const OUTLINE_BUTTON =
    'inline-flex items-center gap-2 rounded-full border border-white/25 font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * The project's series (days, sessions or episode runs) as cards, each with
 * its dates, place, video count and an upload shortcut, plus "New series".
 */
export default function ProjectSeriesSection({ project, series }: Props) {
    const createSeries = useCreateSeries(project.id);

    return (
        <section aria-labelledby="series-heading" className="grid gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-5">
                <h2
                    id="series-heading"
                    className="font-display text-4xl leading-none font-extrabold uppercase"
                >
                    Series
                    <span className="ml-3 font-sans text-base font-medium text-butter-200 tabular-nums">
                        {formatNumber(series.length)}
                    </span>
                </h2>
                <ProjectFormDialog
                    trigger={
                        <button
                            type="button"
                            className={`${OUTLINE_BUTTON} h-10 px-4 text-sm`}
                        >
                            <ListPlus className="size-4" aria-hidden />
                            New series
                        </button>
                    }
                    heading="New series"
                    explanation={`A day, session or episode run inside ${project.title}.`}
                    titlePlaceholder="e.g. Day 1 — Opening"
                    submitLabel="Create series"
                    variant="series"
                    pending={createSeries.isPending}
                    onSubmit={(values) =>
                        createSeries.mutateAsync(values).then((created) => {
                            toast.success(`Created ${created.title}.`);
                            router.reload({ only: ['series'] });
                        })
                    }
                />
            </div>

            {series.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/20 p-8 text-center text-sm text-pine-200/80">
                    No series. Add one if the event has days, sessions or
                    episodes.
                </p>
            ) : (
                <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {series.map((item) => {
                        const place = formatPlace(item.location, item.place);

                        return (
                            <li
                                key={item.id}
                                className="theme-butter grid content-between gap-5 rounded-2xl border border-pine-950/10 bg-white p-5 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]"
                            >
                                <div className="grid gap-2">
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="text-lg leading-snug font-semibold">
                                            {item.title}
                                        </p>
                                        <span className="shrink-0 rounded-full bg-butter-200 px-2.5 py-0.5 text-xs font-medium text-pine-900 tabular-nums">
                                            {formatNumber(item.records_count)}{' '}
                                            {item.records_count === 1
                                                ? 'video'
                                                : 'videos'}
                                        </span>
                                    </div>
                                    <p className="flex items-start gap-2 text-sm text-pine-700">
                                        <CalendarDays
                                            className="mt-0.5 size-4 shrink-0 text-pine-500"
                                            aria-hidden
                                        />
                                        {formatDateRange(
                                            item.date,
                                            item.end_date,
                                        )}
                                        {place && ` · ${place}`}
                                    </p>
                                </div>
                                <Link
                                    href={newRecord({
                                        query: {
                                            project: project.id,
                                            series: item.id,
                                        },
                                    })}
                                    className={`${CARD_BUTTON} h-9 w-fit px-4 text-xs`}
                                >
                                    <Upload className="size-3.5" aria-hidden />
                                    Upload to this series
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
