import { Head } from '@inertiajs/react';
import { useState } from 'react';
import PinePage from '@/components/all/pine-page';
import { index, show } from '@/routes/projects';
import type { VideoPicker, VideoSelection } from '@/types/documents';
import type { Paginated } from '@/types/pagination';
import type {
    ProjectDetail,
    ProjectRecordItem,
    ProjectSeriesItem,
} from '@/types/projects';
import DocumentPickerIntro from './partials/document-picker-intro';
import DocumentSelectionBar from './partials/document-selection-bar';
import GenerateDocumentDialog from './partials/generate-document-dialog';
import ProjectHeader from './partials/project-header';
import ProjectSeriesSection from './partials/project-series-section';
import ProjectVideosSection from './partials/project-videos-section';

type Props = {
    project: ProjectDetail;
    series: ProjectSeriesItem[];
    records: Paginated<ProjectRecordItem>;
    /** Processed videos in the whole project (anyone's): what "Whole project" uses. */
    processedCount: number;
    /** The most videos one article or minutes can be written from. */
    maxDocumentVideos: number;
    canEdit: boolean;
    canDelete: boolean;
};

const NOTHING: VideoSelection = {
    wholeProject: false,
    seriesIds: [],
    recordIds: [],
};

const toggle = (ids: string[], id: string, on: boolean): string[] =>
    on ? [...new Set([...ids, id])] : ids.filter((item) => item !== id);

/**
 * One project: its details, its series, and the videos filed under it.
 * Processed videos, whole series or the whole project can be ticked to
 * write an article or minutes from them.
 */
export default function ProjectShow({
    project,
    series,
    records,
    processedCount,
    maxDocumentVideos,
    canEdit,
    canDelete,
}: Props) {
    const [selection, setSelection] = useState<VideoSelection>(NOTHING);
    const [isWriting, setIsWriting] = useState(false);
    const hasSelection =
        selection.wholeProject ||
        selection.seriesIds.length > 0 ||
        selection.recordIds.length > 0;

    const picker: VideoPicker = {
        selection,
        setRecord: (recordId, checked) =>
            setSelection((current) => ({
                ...current,
                recordIds: toggle(current.recordIds, recordId, checked),
            })),
        setSeries: (seriesId, checked) =>
            setSelection((current) => ({
                ...current,
                seriesIds: toggle(current.seriesIds, seriesId, checked),
            })),
    };

    return (
        <>
            <Head title={project.title} />
            <PinePage className="gap-14">
                <ProjectHeader
                    project={project}
                    canEdit={canEdit}
                    canDelete={canDelete}
                />
                <DocumentPickerIntro
                    processedCount={processedCount}
                    maxVideos={maxDocumentVideos}
                    checked={selection.wholeProject}
                    onCheckedChange={(wholeProject) =>
                        setSelection((current) => ({
                            ...current,
                            wholeProject,
                        }))
                    }
                />
                <ProjectSeriesSection
                    project={project}
                    series={series}
                    picker={picker}
                />
                <ProjectVideosSection records={records} picker={picker} />
            </PinePage>

            {hasSelection && (
                <DocumentSelectionBar
                    selection={selection}
                    processedCount={processedCount}
                    onClear={() => setSelection(NOTHING)}
                    onWrite={() => setIsWriting(true)}
                />
            )}
            <GenerateDocumentDialog
                open={isWriting}
                onOpenChange={setIsWriting}
                projectId={project.id}
                selection={selection}
            />
        </>
    );
}

ProjectShow.layout = (props: Props) => ({
    breadcrumbs: [
        { title: 'Projects', href: index() },
        { title: props.project.title, href: show(props.project.id) },
    ],
});
