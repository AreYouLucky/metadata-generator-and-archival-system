import { Head, router } from '@inertiajs/react';
import { FolderPlus } from 'lucide-react';
import { toast } from 'sonner';
import ListSearch from '@/components/all/list-search';
import PinePage from '@/components/all/pine-page';
import SimplePagination from '@/components/all/simple-pagination';
import ProjectFormDialog from '@/components/encoder/project-form-dialog';
import { useCreateProject } from '@/hooks/use-projects';
import { formatNumber } from '@/lib/utilities';
import { index } from '@/routes/projects';
import type { Paginated } from '@/types/pagination';
import type { ProjectListItem } from '@/types/projects';
import ProjectCard from './partials/project-card';

type Props = {
    projects: Paginated<ProjectListItem>;
    filters: { q: string };
};

/**
 * Projects (events or programmes). Every uploaded video is filed under one.
 * A grid of cover cards, with search and a "New project" dialog.
 */
export default function ProjectsIndex({ projects, filters }: Props) {
    const createProject = useCreateProject();

    return (
        <>
            <Head title="Projects" />
            <PinePage>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <header className="grid max-w-3xl gap-4">
                        <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                            Projects
                        </h1>
                        <p className="text-base leading-relaxed text-pine-100/80">
                            Events and programmes. Every video is filed under a
                            project, and optionally under one of its series (a
                            day, session or episode run).{' '}
                            <span className="font-semibold text-white tabular-nums">
                                {formatNumber(projects.total)}
                            </span>{' '}
                            {filters.q ? 'match' : 'in total'}.
                        </p>
                    </header>
                    <ProjectFormDialog
                        trigger={
                            <button
                                type="button"
                                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
                            >
                                <FolderPlus className="size-4" aria-hidden />
                                New project
                            </button>
                        }
                        heading="New project"
                        explanation="An event or programme that groups videos, e.g. a conference or a campaign."
                        titlePlaceholder="e.g. Regional S&T Fair 2026"
                        submitLabel="Create project"
                        pending={createProject.isPending}
                        onSubmit={(values) =>
                            createProject
                                .mutateAsync(values)
                                .then((project) => {
                                    toast.success(`Created ${project.title}.`);
                                    router.reload({ only: ['projects'] });
                                })
                        }
                    />
                </div>

                <ListSearch
                    url={index.url()}
                    initial={filters.q}
                    label="Search projects"
                />

                {projects.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            {filters.q
                                ? 'No projects match'
                                : 'No projects yet'}
                        </p>
                        <p className="mt-3 text-sm text-pine-200/80">
                            Create the event first, then upload its videos.
                        </p>
                    </div>
                ) : (
                    <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {projects.data.map((project) => (
                            <li key={project.id}>
                                <ProjectCard project={project} />
                            </li>
                        ))}
                    </ul>
                )}

                <SimplePagination page={projects} />
            </PinePage>
        </>
    );
}

ProjectsIndex.layout = {
    breadcrumbs: [{ title: 'Projects', href: index() }],
};
