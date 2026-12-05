import { Link } from '@inertiajs/react';
import { CalendarRange } from 'lucide-react';
import { formatDateRange } from '@/lib/utilities';
import { show } from '@/routes/catalogue/projects';
import type { CatalogueProject } from '@/types/catalogue';

/**
 * An event or programme in the public catalogue, with its dates and how many
 * public videos it has.
 */
export default function ProjectCard({
    project,
}: {
    project: CatalogueProject;
}) {
    return (
        <Link
            href={show(project.id)}
            className="group flex h-full gap-5 rounded-2xl border border-white/10 bg-pine-800/60 p-4 transition hover:border-butter-200/40 hover:bg-pine-800 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
            <div className="aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-pine-950 ring-1 ring-white/10">
                {project.thumbnail ? (
                    <img
                        src={project.thumbnail}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center bg-linear-to-br from-pine-700 to-pine-950">
                        <CalendarRange
                            className="size-6 text-butter-200/60"
                            aria-hidden
                        />
                    </div>
                )}
            </div>
            <div className="grid min-w-0 content-center gap-1.5">
                {project.is_current && (
                    <span className="w-fit rounded-full bg-butter-200 px-2.5 py-0.5 text-xs font-semibold text-pine-950">
                        Happening now
                    </span>
                )}
                <h3 className="line-clamp-2 leading-snug font-semibold text-white decoration-butter-200/70 underline-offset-4 group-hover:underline">
                    {project.title}
                </h3>
                <p className="text-xs text-pine-200/80">
                    {formatDateRange(project.date, project.end_date)}
                    {project.count !== undefined && (
                        <>
                            {' · '}
                            <span className="text-butter-200/80">
                                {project.count === 1
                                    ? '1 video'
                                    : `${project.count} videos`}
                            </span>
                        </>
                    )}
                </p>
            </div>
        </Link>
    );
}
