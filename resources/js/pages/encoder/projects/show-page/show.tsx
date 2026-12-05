import { Head } from '@inertiajs/react';
import PinePage from '@/components/all/pine-page';
import { index, show } from '@/routes/projects';
import type { Paginated } from '@/types/pagination';
import type {
    ProjectDetail,
    ProjectRecordItem,
    ProjectSeriesItem,
} from '@/types/projects';
import ProjectHeader from './partials/project-header';
import ProjectSeriesSection from './partials/project-series-section';
import ProjectVideosSection from './partials/project-videos-section';

type Props = {
    project: ProjectDetail;
    series: ProjectSeriesItem[];
    records: Paginated<ProjectRecordItem>;
    canEdit: boolean;
    canDelete: boolean;
};

/**
 * One project: its details, its series, and the videos filed under it.
 */
export default function ProjectShow({
    project,
    series,
    records,
    canEdit,
    canDelete,
}: Props) {
    return (
        <>
            <Head title={project.title} />
            <PinePage className="gap-14">
                <ProjectHeader
                    project={project}
                    canEdit={canEdit}
                    canDelete={canDelete}
                />
                <ProjectSeriesSection project={project} series={series} />
                <ProjectVideosSection records={records} />
            </PinePage>
        </>
    );
}

ProjectShow.layout = (props: Props) => ({
    breadcrumbs: [
        { title: 'Projects', href: index() },
        { title: props.project.title, href: show(props.project.id) },
    ],
});
