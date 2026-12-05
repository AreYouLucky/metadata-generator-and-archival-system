import { Head, Link } from '@inertiajs/react';
import { ExternalLink, Globe, ShieldAlert } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import ReopenRecordButton from '@/components/admin/reopen-record-button';
import ReviewHistory from '@/components/all/review-history';
import PinePage from '@/components/all/pine-page';
import ReviewStatusBadge from '@/components/all/review-status-badge';
import { Button } from '@/components/ui/button';
import { formatDateTime, languageName } from '@/lib/utilities';
import { index, show } from '@/routes/admin/approvals';
import { captions, show as workspace } from '@/routes/records';
import type { Archive } from '@/types/archive';
import type {
    ActiveMetadata,
    Speaker,
    Translation,
    WorkspaceTranscript,
} from '@/types/records';
import type {
    ApprovalRecord,
    FaceSummary,
    ReviewHistoryItem,
} from '@/types/reviews';
import type { VisualFrame } from '@/types/visuals';
import RecordSummary from './partials/record-summary';
import ReviewArchive from './partials/review-archive';
import ReviewDecisionForm from './partials/review-decision-form';
import ReviewFaces from './partials/review-faces';
import ReviewMetadata from './partials/review-metadata';
import ReviewTabBar from './partials/review-tab-bar';
import type { ReviewTab } from './partials/review-tab-bar';
import ReviewTranscript from './partials/review-transcript';
import ReviewTranslations from './partials/review-translations';
import ReviewVisuals from './partials/review-visuals';

type Props = {
    record: ApprovalRecord;
    media: { url: string; playable: boolean };
    transcript: WorkspaceTranscript | null;
    speakers: Speaker[];
    metadata: ActiveMetadata | null;
    translations: Translation[];
    archive: Archive;
    /** What would still keep the record off the public site once approved. */
    publicBlockers: string[];
    /** People on screen (face counts only); null when never counted. */
    faces: FaceSummary | null;
    /** Key frames with their analysis, for the Visuals table. */
    frames: VisualFrame[];
    history: ReviewHistoryItem[];
    canReview: boolean;
    canReopen: boolean;
};

/**
 * Review one submitted record: watch it (with captions), go through
 * everything the encoder did in the workspace as tables (overview,
 * transcript, AI metadata, archive record, translations), read the review
 * history, then approve, request changes or reject with notes.
 */
export default function ApprovalShow({
    record,
    media,
    transcript,
    speakers,
    metadata,
    translations,
    archive,
    publicBlockers,
    faces,
    frames,
    history,
    canReview,
    canReopen,
}: Props) {
    const video = useRef<HTMLVideoElement>(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [tab, setTab] = useState<ReviewTab>('overview');
    const filedUnder = [record.project, record.series]
        .filter(Boolean)
        .join(' › ');
    const captionLanguages = [
        ...(transcript && transcript.segments.length > 0
            ? [transcript.language]
            : []),
        ...translations
            .filter((item) => item.status === 'done')
            .map((item) => item.language),
    ];

    const seek = useCallback((seconds: number) => {
        if (!video.current) {
            return;
        }

        video.current.currentTime = seconds;
        void video.current.play().catch(() => undefined);
    }, []);

    return (
        <>
            <Head title={`Review: ${record.title}`} />
            <PinePage>
                <header className="grid max-w-5xl gap-4">
                    <h1 className="font-display text-4xl leading-[0.9] font-black text-balance uppercase sm:text-5xl xl:text-6xl">
                        {record.title}
                    </h1>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-pine-100/80">
                        {record.accession_number && (
                            <span className="font-mono text-butter-200">
                                {record.accession_number}
                            </span>
                        )}
                        {filedUnder && <span>{filedUnder}</span>}
                        {record.creator && (
                            <span>
                                Encoded by{' '}
                                <span className="font-semibold text-white">
                                    {record.creator}
                                </span>
                            </span>
                        )}
                    </p>
                </header>

                <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
                    <div className="grid min-w-0 content-start gap-6">
                        <div className="rounded-[1.25rem] bg-butter-200 p-2 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)]">
                            <div className="overflow-hidden rounded-xl bg-black">
                                {media.playable ? (
                                    <video
                                        ref={video}
                                        src={media.url}
                                        controls
                                        preload="metadata"
                                        className="aspect-video max-h-[28rem] w-full"
                                        onTimeUpdate={(event) =>
                                            setCurrentTime(
                                                event.currentTarget.currentTime,
                                            )
                                        }
                                    >
                                        {captionLanguages.map((language) => (
                                            <track
                                                key={language}
                                                kind="captions"
                                                src={captions.url([
                                                    record.id,
                                                    language,
                                                ])}
                                                srcLang={language}
                                                label={languageName(language)}
                                            />
                                        ))}
                                    </video>
                                ) : (
                                    <p className="flex aspect-video items-center justify-center text-sm text-neutral-400">
                                        No playable file yet.
                                    </p>
                                )}
                            </div>
                        </div>

                        <ReviewTabBar
                            active={tab}
                            onChange={setTab}
                            counts={{
                                transcript: transcript?.segments.length ?? 0,
                                visuals: frames.length,
                                translations: translations.length,
                            }}
                        />

                        <div className="theme-butter rounded-2xl border border-pine-950/10 bg-white p-5 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)] sm:p-6">
                            {tab === 'overview' && (
                                <RecordSummary record={record} />
                            )}
                            {tab === 'transcript' && (
                                <ReviewTranscript
                                    transcript={transcript}
                                    speakers={speakers}
                                    currentTime={currentTime}
                                    onSeek={seek}
                                />
                            )}
                            {tab === 'metadata' && (
                                <ReviewMetadata
                                    metadata={metadata}
                                    onSeek={seek}
                                />
                            )}
                            {tab === 'archive' && (
                                <ReviewArchive
                                    archive={archive}
                                    record={record}
                                />
                            )}
                            {tab === 'visuals' && (
                                <ReviewVisuals frames={frames} onSeek={seek} />
                            )}
                            {tab === 'translations' && (
                                <ReviewTranslations
                                    recordId={record.id}
                                    translations={translations}
                                    onSeek={seek}
                                />
                            )}
                        </div>
                    </div>

                    <aside className="grid content-start gap-6 xl:sticky xl:top-20 xl:self-start">
                        <section className="theme-butter grid gap-4 rounded-2xl border border-pine-950/10 bg-white p-5 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="font-display text-2xl leading-none font-extrabold uppercase">
                                    Decision
                                </h2>
                                <ReviewStatusBadge
                                    status={record.review_status}
                                />
                            </div>
                            <p className="-mt-2 text-xs text-pine-600">
                                Submitted {formatDateTime(record.submitted_at)}
                            </p>

                            {publicBlockers.length === 0 ? (
                                <p className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                                    <Globe
                                        className="mt-0.5 size-4 shrink-0"
                                        aria-hidden
                                    />
                                    Approving publishes it to the public
                                    catalogue.
                                </p>
                            ) : (
                                <div className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                                    <ShieldAlert
                                        className="mt-0.5 size-4 shrink-0"
                                        aria-hidden
                                    />
                                    <div>
                                        <p>
                                            Approving keeps it in the archive
                                            but off the public catalogue:
                                        </p>
                                        <ul className="mt-1 list-disc pl-4">
                                            {publicBlockers.map((reason) => (
                                                <li key={reason}>{reason}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {canReview ? (
                                <ReviewDecisionForm recordId={record.id} />
                            ) : (
                                <p className="text-sm text-pine-600">
                                    This record isn&apos;t waiting for review.
                                </p>
                            )}

                            <div className="flex flex-wrap gap-2 border-t border-pine-950/10 pt-4">
                                {canReopen && (
                                    <ReopenRecordButton
                                        recordId={record.id}
                                        reloadProps={[
                                            'record',
                                            'history',
                                            'canReview',
                                            'canReopen',
                                            'publicBlockers',
                                        ]}
                                    />
                                )}
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="rounded-full"
                                    asChild
                                >
                                    <Link href={workspace(record.id)}>
                                        <ExternalLink aria-hidden />
                                        Open in workspace
                                    </Link>
                                </Button>
                            </div>
                        </section>

                        {faces && <ReviewFaces faces={faces} onSeek={seek} />}

                        <section className="theme-butter grid gap-4 rounded-2xl border border-pine-950/10 bg-white p-5 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                            <h2 className="font-display text-xl leading-none font-extrabold uppercase">
                                Review history
                            </h2>
                            <ReviewHistory history={history} />
                        </section>
                    </aside>
                </div>
            </PinePage>
        </>
    );
}

ApprovalShow.layout = ({ record }: Props) => ({
    breadcrumbs: [
        { title: 'Approvals', href: index() },
        { title: record.title, href: show(record.id) },
    ],
});
