import { Head, Link } from '@inertiajs/react';
import { CalendarRange, MapPin } from 'lucide-react';
import SimplePagination from '@/components/all/simple-pagination';
import RecordGrid from '@/components/user/record-grid';
import { cn } from '@/lib/utils';
import { formatDateRange, formatPlace } from '@/lib/utilities';
import { show } from '@/routes/catalogue/projects';
import { show as showSeries } from '@/routes/catalogue/series';
import type {
    CataloguePage,
    CatalogueProject,
    CatalogueSeriesOption,
} from '@/types/catalogue';

type Props = {
    project: CatalogueProject & {
        description: string | null;
        agency: string | null;
        place: string | null;
        location: string | null;
    };
    series: CatalogueSeriesOption[];
    records: CataloguePage;
    activeSeries: string | null;
};

/**
 * An event or programme: its dates, place and agency, its series as tabs,
 * and its published videos.
 */
export default function Project({
    project,
    series,
    records,
    activeSeries,
}: Props) {
    const place = formatPlace(project.location, project.place);
    const tab = (active: boolean) =>
        cn(
            'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            active
                ? 'border-white bg-white text-pine-950'
                : 'border-white/15 text-pine-50 hover:border-white/35 hover:bg-white/10',
        );

    return (
        <>
            <Head title={project.title} />
            <div className="grid gap-12">
                <header className="grid gap-12 border-b border-white/15 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-center lg:gap-16 2xl:grid-cols-[minmax(0,1fr)_minmax(0,36rem)]">
                    <div className="grid content-start gap-6">
                        {project.is_current && (
                            <span className="w-fit rounded-full bg-butter-200 px-3 py-1 text-xs font-semibold text-pine-950">
                                Happening now
                            </span>
                        )}
                        <h1 className="font-display text-5xl leading-[0.9] font-black text-balance uppercase sm:text-6xl xl:text-7xl">
                            {project.title}
                        </h1>
                        <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-pine-100/85">
                            <span className="inline-flex items-center gap-1.5">
                                <CalendarRange
                                    className="size-4 text-butter-200"
                                    aria-hidden
                                />
                                {formatDateRange(
                                    project.date,
                                    project.end_date,
                                )}
                            </span>
                            {place && (
                                <span className="inline-flex items-center gap-1.5">
                                    <MapPin
                                        className="size-4 text-butter-200"
                                        aria-hidden
                                    />
                                    {place}
                                </span>
                            )}
                            {project.agency && <span>{project.agency}</span>}
                        </p>
                        {project.description && (
                            <p className="max-w-3xl text-justify leading-relaxed hyphens-auto whitespace-pre-line text-pine-50/85">
                                {project.description}
                            </p>
                        )}
                    </div>
                    {project.thumbnail && (
                        <div className="rotate-2 rounded-[1.25rem] bg-butter-200 p-2 shadow-[0_30px_60px_-24px_rgb(0_0_0/0.75)] sm:p-2.5">
                            <img
                                src={project.thumbnail}
                                alt=""
                                className="aspect-video w-full rounded-xl bg-pine-950 object-cover"
                            />
                        </div>
                    )}
                </header>

                {series.length > 0 && (
                    <nav
                        aria-label="Series"
                        className="flex gap-2.5 overflow-x-auto pb-1"
                    >
                        <Link
                            href={show(project.id)}
                            preserveScroll
                            className={tab(activeSeries === null)}
                        >
                            All videos
                        </Link>
                        {series.map((item) => (
                            <Link
                                key={item.id}
                                href={show(project.id, {
                                    query: { series: item.id },
                                })}
                                preserveScroll
                                className={tab(activeSeries === item.id)}
                            >
                                {item.title}
                                <span className="ml-1.5 text-xs tabular-nums opacity-60">
                                    {item.count}
                                </span>
                            </Link>
                        ))}
                    </nav>
                )}

                {activeSeries && (
                    <p className="-mt-6 text-sm">
                        <Link
                            href={showSeries(activeSeries)}
                            className="font-medium text-butter-200 underline-offset-4 hover:underline"
                        >
                            Open the series page
                        </Link>
                    </p>
                )}

                <RecordGrid
                    records={records.data}
                    empty="No published videos here yet."
                />
                <SimplePagination page={records} />
            </div>
        </>
    );
}
