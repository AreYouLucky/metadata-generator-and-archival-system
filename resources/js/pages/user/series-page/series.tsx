import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarRange, MapPin } from 'lucide-react';
import SimplePagination from '@/components/all/simple-pagination';
import RecordGrid from '@/components/user/record-grid';
import { formatDateRange, formatPlace } from '@/lib/utilities';
import { show } from '@/routes/catalogue/projects';
import type { CataloguePage, CatalogueProject } from '@/types/catalogue';

type Props = {
    series: {
        id: string;
        title: string;
        description: string | null;
        date: string | null;
        end_date: string | null;
        place: string | null;
        location: string | null;
    };
    project: CatalogueProject | null;
    records: CataloguePage;
};

/**
 * One series (a day, session or episode run) of an event, with its videos.
 */
export default function Series({ series, project, records }: Props) {
    const place = formatPlace(series.location, series.place);

    return (
        <>
            <Head title={series.title} />
            <div className="grid gap-12">
                <header className="grid gap-6 border-b border-white/15 pb-12">
                    {project && (
                        <Link
                            href={show(project.id)}
                            className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-butter-200 underline-offset-4 hover:underline"
                        >
                            <ArrowLeft
                                className="size-4 transition-transform group-hover:-translate-x-0.5"
                                aria-hidden
                            />
                            {project.title}
                        </Link>
                    )}
                    <h1 className="font-display text-5xl leading-[0.9] font-black text-balance uppercase sm:text-6xl xl:text-7xl">
                        {series.title}
                    </h1>
                    <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-pine-100/85">
                        {series.date && (
                            <span className="inline-flex items-center gap-1.5">
                                <CalendarRange
                                    className="size-4 text-butter-200"
                                    aria-hidden
                                />
                                {formatDateRange(series.date, series.end_date)}
                            </span>
                        )}
                        {place && (
                            <span className="inline-flex items-center gap-1.5">
                                <MapPin
                                    className="size-4 text-butter-200"
                                    aria-hidden
                                />
                                {place}
                            </span>
                        )}
                    </p>
                    {series.description && (
                        <p className="max-w-3xl text-justify leading-relaxed hyphens-auto whitespace-pre-line text-pine-50/85">
                            {series.description}
                        </p>
                    )}
                </header>

                <RecordGrid
                    records={records.data}
                    empty="No published videos here yet."
                />
                <SimplePagination page={records} />
            </div>
        </>
    );
}
