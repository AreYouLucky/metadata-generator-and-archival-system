import { Head, Link, usePage, usePoll } from '@inertiajs/react';
import { FileVideo, Upload } from 'lucide-react';
import { useEffect } from 'react';
import PinePage from '@/components/all/pine-page';

import { dashboard } from '@/routes';
import { create, index as records } from '@/routes/records';
import type {
    DashboardActivityDay,
    DashboardAllowance,
    DashboardAttentionItem,
    DashboardDraftItem,
    DashboardProcessingItem,
    DashboardProjectItem,
    DashboardStats,
} from '@/types/dashboard';
import ActivityChart from './partials/activity-chart';
import AttentionList from './partials/attention-list';
import DraftList from './partials/draft-list';
import ProcessingAllowance from './partials/processing-allowance';
import ProcessingList from './partials/processing-list';
import ProjectList from './partials/project-list';
import ReviewPipeline from './partials/review-pipeline';
import StatTiles from './partials/stat-tiles';

type Props = {
    isAdmin: boolean;
    stats: DashboardStats;
    activity: DashboardActivityDay[];
    attention: DashboardAttentionItem[];
    processing: DashboardProcessingItem[];
    drafts: DashboardDraftItem[];
    projects: DashboardProjectItem[];
    allowance: DashboardAllowance;
};

/** How often the processing section refreshes while something is running. */
const POLL_MS = 10_000;

function greeting(): string {
    const hour = new Date().getHours();

    if (hour < 12) {
        return 'Good morning';
    }

    return hour < 18 ? 'Good afternoon' : 'Good evening';
}

/**
 * The encoder and admin home: headline numbers, what needs attention, what
 * is processing, and where to pick up work. Encoders see their own records;
 * admins see the whole archive.
 */
export default function Dashboard({
    isAdmin,
    stats,
    activity,
    attention,
    processing,
    drafts,
    projects,
    allowance,
}: Props) {
    const name = usePage().props.auth.user?.name?.split(' ')[0];

    // Only the sections a finished stage can change are reloaded, and only
    // while something is in the pipeline.
    const { start, stop } = usePoll(
        POLL_MS,
        { only: ['stats', 'processing', 'attention', 'drafts'] },
        { autoStart: false },
    );
    const isProcessing = processing.length > 0;

    useEffect(() => {
        if (isProcessing) {
            start();
        } else {
            stop();
        }

        return stop;
    }, [isProcessing, start, stop]);

    return (
        <>
            <Head title="Dashboard" />
            <PinePage>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <header className="grid gap-4">
                        <h1 className="font-display text-5xl leading-[0.9] font-black text-balance uppercase sm:text-6xl xl:text-7xl">
                            {greeting()}
                            {name ? (
                                <>
                                    ,{' '}
                                    <span className="text-butter-gradient">
                                        {name}.
                                    </span>
                                </>
                            ) : (
                                '.'
                            )}
                        </h1>
                        <p className="text-base text-pine-100/80">
                            {isAdmin
                                ? 'Everything happening across the archive.'
                                : 'Your uploads, their processing and reviews.'}
                        </p>
                    </header>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href={records()}
                            className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <FileVideo className="size-4" aria-hidden />
                            All records
                        </Link>
                        <Link
                            href={create()}
                            className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
                        >
                            <Upload className="size-4" aria-hidden />
                            Upload video
                        </Link>
                    </div>
                </div>

                <StatTiles stats={stats} isAdmin={isAdmin} />

                <div className="grid gap-8 xl:grid-cols-3">
                    <div className="grid content-start gap-8 xl:col-span-2">
                        <ActivityChart days={activity} />
                        <ReviewPipeline stats={stats} />
                        <div className="grid gap-8 md:grid-cols-2">
                            <DraftList items={drafts} />
                            <ProjectList items={projects} isAdmin={isAdmin} />
                        </div>
                    </div>

                    <div className="grid content-start gap-8">
                        <AttentionList items={attention} />
                        <ProcessingList items={processing} stats={stats} />
                        {allowance && (
                            <ProcessingAllowance allowance={allowance} />
                        )}
                    </div>
                </div>
            </PinePage>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
