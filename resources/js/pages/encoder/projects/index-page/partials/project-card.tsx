import { Link } from '@inertiajs/react';
import { Building2, CalendarDays, FolderKanban, MapPin } from 'lucide-react';
import { formatDateRange, formatNumber, formatPlace } from '@/lib/utilities';
import { show } from '@/routes/projects';
import type { ProjectListItem } from '@/types/projects';

type Props = {
    project: ProjectListItem;
};

/**
 * One project in the grid: cover with its counts, then the name, dates,
 * agency and place. The card lifts on hover.
 */
export default function ProjectCard({ project }: Props) {
    const place = formatPlace(project.location, project.place);

    return (
        <Link
            href={show(project.id)}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)] transition duration-300 hover:-translate-y-1 hover:border-pine-700/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none"
        >
            <div className="relative aspect-video overflow-hidden bg-pine-950">
                {project.thumbnail_url ? (
                    <img
                        src={project.thumbnail_url}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center bg-linear-to-br from-pine-700 to-pine-950">
                        <FolderKanban
                            className="size-10 text-butter-200/60"
                            aria-hidden
                        />
                    </div>
                )}
                <span className="absolute top-3 right-3 rounded-full bg-pine-950/85 px-3 py-1 text-xs font-medium text-white tabular-nums backdrop-blur">
                    {formatNumber(project.series_count)} series ·{' '}
                    <span className="text-butter-200">
                        {formatNumber(project.records_count)}{' '}
                        {project.records_count === 1 ? 'video' : 'videos'}
                    </span>
                </span>
            </div>
            <div className="grid flex-1 content-start gap-3 p-5">
                <h2 className="line-clamp-2 font-display text-2xl leading-[0.95] font-extrabold uppercase">
                    {project.title}
                </h2>
                <div className="grid gap-1.5 text-sm text-pine-700">
                    <span className="flex items-center gap-2">
                        <CalendarDays
                            className="size-4 shrink-0 text-pine-500"
                            aria-hidden
                        />
                        {formatDateRange(project.date, project.end_date)}
                    </span>
                    {project.agency && (
                        <span
                            className="flex items-center gap-2"
                            title={project.agency.name}
                        >
                            <Building2
                                className="size-4 shrink-0 text-pine-500"
                                aria-hidden
                            />
                            <span className="truncate">
                                {project.agency.acronym ?? project.agency.name}
                            </span>
                        </span>
                    )}
                    {place && (
                        <span className="flex items-center gap-2">
                            <MapPin
                                className="size-4 shrink-0 text-pine-500"
                                aria-hidden
                            />
                            <span className="truncate">{place}</span>
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}
