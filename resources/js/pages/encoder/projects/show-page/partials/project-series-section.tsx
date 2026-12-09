import { router } from '@inertiajs/react';
import { ListPlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import ProjectFormDialog from '@/components/encoder/project-form-dialog';
import { useCreateSeries } from '@/hooks/use-projects';
import { formatNumber } from '@/lib/utilities';
import type { VideoPicker } from '@/types/documents';
import type { ProjectDetail, ProjectSeriesItem } from '@/types/projects';
import SeriesAccordionItem from './series-accordion-item';

type Props = {
    project: ProjectDetail;
    series: ProjectSeriesItem[];
    picker: VideoPicker;
};

const OUTLINE_BUTTON =
    'inline-flex items-center gap-2 rounded-full border border-white/25 font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * The project's series (days, sessions or episode runs) as an accordion:
 * each row shows its dates, place and video count, and opening it (one at a
 * time) lists the videos filed under it. Plus "New series".
 */
export default function ProjectSeriesSection({
    project,
    series,
    picker,
}: Props) {
    const createSeries = useCreateSeries(project.id);
    const [openId, setOpenId] = useState<string | null>(null);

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
                <ul className="theme-butter divide-y divide-pine-950/10 overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                    {series.map((item) => (
                        <SeriesAccordionItem
                            key={item.id}
                            projectId={project.id}
                            series={item}
                            open={openId === item.id}
                            onOpenChange={(open) =>
                                setOpenId(open ? item.id : null)
                            }
                            picker={picker}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
}
