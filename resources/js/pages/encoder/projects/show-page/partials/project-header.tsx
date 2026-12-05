import { Link } from '@inertiajs/react';
import { Building2, CalendarDays, MapPin, Upload } from 'lucide-react';
import { formatDateRange, formatPlace } from '@/lib/utilities';
import { create as newRecord } from '@/routes/records';
import type { ProjectDetail } from '@/types/projects';
import DeleteProjectButton from './delete-project-button';
import EditProjectButton from './edit-project-button';

type Props = {
    project: ProjectDetail;
    canEdit: boolean;
    canDelete: boolean;
};

/**
 * The project's display title, dates, agency, place and description, its
 * actions, and the cover as a tilted print in a butter frame.
 */
export default function ProjectHeader({ project, canEdit, canDelete }: Props) {
    const place = formatPlace(project.location, project.place);

    return (
        <header className="grid gap-12 border-b border-white/15 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-16 2xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]">
            <div className="grid content-start gap-6">
                <h1 className="font-display text-5xl leading-[0.9] font-black text-balance uppercase sm:text-6xl xl:text-7xl">
                    {project.title}
                </h1>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-pine-100/85">
                    <span className="flex items-center gap-2">
                        <CalendarDays
                            className="size-4 text-butter-200"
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
                                className="size-4 text-butter-200"
                                aria-hidden
                            />
                            {project.agency.acronym ?? project.agency.name}
                        </span>
                    )}
                    {place && (
                        <span className="flex items-center gap-2">
                            <MapPin
                                className="size-4 text-butter-200"
                                aria-hidden
                            />
                            {place}
                        </span>
                    )}
                </div>
                {project.description && (
                    <p className="max-w-3xl text-justify leading-relaxed hyphens-auto whitespace-pre-line text-pine-50/85">
                        {project.description}
                    </p>
                )}
                <div className="flex flex-wrap gap-3">
                    <Link
                        href={newRecord({ query: { project: project.id } })}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
                    >
                        <Upload className="size-4" aria-hidden />
                        Upload to this project
                    </Link>
                    {canEdit && <EditProjectButton project={project} />}
                    {canDelete && <DeleteProjectButton project={project} />}
                </div>
            </div>

            {project.thumbnail_url && (
                <div className="rotate-2 rounded-[1.25rem] bg-butter-200 p-2 shadow-[0_30px_60px_-24px_rgb(0_0_0/0.75)] sm:p-2.5">
                    <img
                        src={project.thumbnail_url}
                        alt=""
                        className="aspect-video w-full rounded-xl bg-pine-950 object-cover"
                    />
                </div>
            )}
        </header>
    );
}
