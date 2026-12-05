import { Head, router } from '@inertiajs/react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import PinePage from '@/components/all/pine-page';
import { DEFAULT_VISUAL_ANALYSIS } from '@/components/encoder/visual-analysis-options';
import { Spinner } from '@/components/ui/spinner';
import { useImportMedia } from '@/hooks/use-import-media';
import type { BinItem } from '@/hooks/use-import-media';
import { formatNumber, getErrorMessage } from '@/lib/utilities';
import { index as projectsIndex, show as showProject } from '@/routes/projects';
import { create } from '@/routes/records';
import type { ProjectOption } from '@/types/projects';
import type { PresetName, PresetRules } from '@/types/records';
import type { DailyLimit } from '@/types/usage';
import ImportPreview from './partials/import-preview';
import MediaBin from './partials/media-bin';
import ProjectPicker from './partials/project-picker';
import UploadOptions from './partials/upload-options';
import type { UploadOptionValues } from './partials/upload-options';
import UploadStatusBar from './partials/upload-status-bar';
import type { UploadProgress } from './partials/upload-status-bar';

type Props = {
    initialProject: ProjectOption | null;
    /** Preselected series of `initialProject` (from a series row). */
    initialSeriesId: string | null;
    presets: PresetRules[];
    limits: {
        max_upload_mb: number;
        max_video_minutes: number;
        max_batch_size: number;
    };
    /** Today's processing allowance (checked again on the server). */
    dailyLimit: DailyLimit | null;
};

/**
 * "Import media" on a pine page: the chosen clip's preview in a butter frame
 * with the media bin (files and web addresses) below it, the import settings
 * on a white card beside them, and the upload progress in a status bar pinned
 * to the bottom. One clip makes a record; several make a batch.
 */
export default function CreateRecord({
    initialProject,
    initialSeriesId,
    presets,
    limits,
    dailyLimit,
}: Props) {
    const [items, setItems] = useState<BinItem[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [durations, setDurations] = useState<Record<string, number | null>>(
        {},
    );
    const [batchName, setBatchName] = useState('');
    const [project, setProject] = useState<ProjectOption | null>(
        initialProject,
    );
    const [seriesId, setSeriesId] = useState<string | null>(initialSeriesId);
    const [progress, setProgress] = useState<UploadProgress | null>(null);
    const [options, setOptions] = useState<UploadOptionValues>({
        preset: (presets[0]?.name ?? 'generic') as PresetName,
        customPrompt: '',
        expectedMd5: '',
        expectedSha256: '',
        diarization: false,
        ...DEFAULT_VISUAL_ANALYSIS,
    });
    const startedAt = useRef(0);
    const importMedia = useImportMedia();
    const pending = importMedia.isPending;

    const selected = items.find((item) => item.id === selectedId) ?? null;
    const invalidIds = useMemo(
        () =>
            new Set(
                items
                    .filter(
                        (item) =>
                            item.kind === 'file' &&
                            (item.file.size >
                                limits.max_upload_mb * 1024 * 1024 ||
                                (durations[item.id] ?? 0) >
                                    limits.max_video_minutes * 60),
                    )
                    .map((item) => item.id),
            ),
        [items, durations, limits],
    );
    const totalBytes = items.reduce(
        (sum, item) => sum + (item.kind === 'file' ? item.file.size : 0),
        0,
    );
    const limitReached =
        dailyLimit?.remaining !== null &&
        dailyLimit?.remaining !== undefined &&
        dailyLimit.remaining <= 0;
    const canStart =
        items.length > 0 &&
        project !== null &&
        invalidIds.size === 0 &&
        !limitReached &&
        !pending;

    const add = useCallback(
        (added: BinItem[]) => {
            setItems((current) => {
                const room = limits.max_batch_size - current.length;

                if (added.length > room) {
                    toast.warning(
                        'A batch holds at most ' +
                            limits.max_batch_size +
                            ' videos.',
                    );
                }

                return [...current, ...added.slice(0, Math.max(0, room))];
            });
            setSelectedId((current) => current ?? added[0]?.id ?? null);
        },
        [limits.max_batch_size],
    );
    const addFiles = useCallback(
        (files: File[]) =>
            add(
                files.map((file) => ({
                    id: crypto.randomUUID(),
                    kind: 'file' as const,
                    file,
                    title: '',
                })),
            ),
        [add],
    );
    const addUrl = useCallback(
        (url: string) =>
            add([{ id: crypto.randomUUID(), kind: 'url', url, title: '' }]),
        [add],
    );
    const measured = useCallback(
        (id: string, duration: number | null) =>
            setDurations((current) =>
                current[id] === duration
                    ? current
                    : { ...current, [id]: duration },
            ),
        [],
    );
    const remove = (id: string) => {
        const rest = items.filter((item) => item.id !== id);
        setItems(rest);
        setSelectedId((current) =>
            current === id ? (rest[0]?.id ?? null) : current,
        );
    };
    const setTitle = (title: string) =>
        setItems((current) =>
            current.map((item) =>
                item.id === selectedId ? { ...item, title } : item,
            ),
        );

    const start = () => {
        if (!canStart || !project) {
            return;
        }

        startedAt.current = performance.now();
        setProgress({ sent: 0, startedAt: startedAt.current, itemIndex: 0 });
        importMedia.mutate(
            {
                items,
                batchName,
                projectId: project.id,
                seriesId,
                options: {
                    preset: options.preset,
                    custom_prompt: options.customPrompt,
                    visual_analysis: options.visualAnalysis,
                    ocr: options.ocr,
                    object_detection: options.objectDetection,
                    diarization: options.diarization,
                },
                expectedMd5: options.expectedMd5,
                expectedSha256: options.expectedSha256,
                onProgress: (sent, itemIndex) =>
                    setProgress({
                        sent,
                        itemIndex,
                        startedAt: startedAt.current,
                    }),
            },
            {
                onSuccess: (created) => {
                    toast.success(
                        items.length > 1
                            ? 'Batch created. Processing has started.'
                            : 'Import started. Processing follows.',
                    );
                    router.visit(created.url);
                },
                onError: (error) => {
                    setProgress(null);
                    toast.error(getErrorMessage(error, 'The import failed.'));
                },
            },
        );
    };

    return (
        <>
            <Head title="New record" />
            <PinePage>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <header className="grid max-w-3xl gap-4">
                        <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                            Import media
                        </h1>
                        <p className="text-base leading-relaxed text-pine-100/80">
                            Add one video to make a record, or several to make a
                            batch. File it under a project, choose what the AI
                            should look for, then upload.
                        </p>
                    </header>
                    <div className="flex flex-wrap items-center gap-3">
                        {dailyLimit?.limit !== null &&
                            dailyLimit?.limit !== undefined && (
                                <span
                                    className={
                                        limitReached
                                            ? 'rounded-full bg-amber-400/15 px-3 py-1.5 text-xs font-medium text-amber-200'
                                            : 'rounded-full border border-white/15 px-3 py-1.5 text-xs text-pine-100'
                                    }
                                    title="Transcription minutes you can still process today"
                                >
                                    {limitReached
                                        ? "Today's " +
                                          dailyLimit.limit +
                                          '-minute processing limit is used up'
                                        : formatNumber(
                                              dailyLimit.remaining ?? 0,
                                              1,
                                          ) +
                                          ' of ' +
                                          dailyLimit.limit +
                                          ' min left today'}
                                </span>
                            )}
                        <button
                            type="button"
                            className="inline-flex h-11 items-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                            onClick={() =>
                                router.visit(
                                    initialProject
                                        ? showProject.url(initialProject.id)
                                        : projectsIndex.url(),
                                )
                            }
                            disabled={pending}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={start}
                            disabled={!canStart}
                            className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-950 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                        >
                            {pending && <Spinner />}
                            {items.length > 1
                                ? 'Import ' + items.length + ' as a batch'
                                : 'Upload and process'}
                        </button>
                    </div>
                </div>

                <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_26rem] 2xl:grid-cols-[minmax(0,1fr)_30rem]">
                    <div className="grid gap-8">
                        <div className="rounded-[1.25rem] bg-butter-200 p-2 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)]">
                            <div className="aspect-video overflow-hidden rounded-xl bg-pine-950">
                                <ImportPreview item={selected} />
                            </div>
                        </div>
                        <div className="theme-butter overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                            <MediaBin
                                items={items}
                                selectedId={selectedId}
                                invalidIds={invalidIds}
                                onAddFiles={addFiles}
                                onAddUrl={addUrl}
                                onSelect={setSelectedId}
                                onRemove={remove}
                                onMeasured={measured}
                                disabled={pending}
                                maxUploadMb={limits.max_upload_mb}
                                maxVideoMinutes={limits.max_video_minutes}
                                maxBatchSize={limits.max_batch_size}
                            />
                        </div>
                    </div>
                    <div className="theme-butter overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                        <UploadOptions
                            presets={presets}
                            values={options}
                            onChange={setOptions}
                            title={selected ? selected.title : null}
                            onTitleChange={setTitle}
                            batchName={items.length > 1 ? batchName : null}
                            onBatchNameChange={setBatchName}
                            checksumsAvailable={
                                items.length === 1 && items[0].kind === 'file'
                            }
                            disabled={pending}
                        >
                            <ProjectPicker
                                project={project}
                                seriesId={seriesId}
                                disabled={pending}
                                onChange={(nextProject, nextSeries) => {
                                    setProject(nextProject);
                                    setSeriesId(nextSeries);
                                }}
                            />
                        </UploadOptions>
                    </div>
                </div>

                {/* Pinned to the bottom of the screen while scrolling. */}
                <div className="sticky bottom-4 z-20 shadow-[0_20px_50px_-10px_rgb(0_0_0/0.8)]">
                    <UploadStatusBar
                        itemCount={items.length}
                        totalBytes={totalBytes}
                        progress={progress}
                        pending={pending}
                        projectChosen={project !== null}
                    />
                </div>
            </PinePage>
        </>
    );
}

/**
 * Uploads start from a project or one of its series, so the trail follows
 * them (there is no record list). Series have no page of their own; that
 * crumb opens the project.
 */
CreateRecord.layout = ({ initialProject, initialSeriesId }: Props) => {
    const series = initialProject?.series.find(
        (item) => item.id === initialSeriesId,
    );

    return {
        breadcrumbs: [
            { title: 'Projects', href: projectsIndex() },
            ...(initialProject
                ? [
                      {
                          title: initialProject.title,
                          href: showProject(initialProject.id),
                      },
                      ...(series
                          ? [
                                {
                                    title: series.title,
                                    href: showProject(initialProject.id),
                                },
                            ]
                          : []),
                  ]
                : []),
            {
                title: 'Upload video',
                href: create({
                    query: {
                        project: initialProject?.id ?? null,
                        series: series?.id ?? null,
                    },
                }),
            },
        ],
    };
};
