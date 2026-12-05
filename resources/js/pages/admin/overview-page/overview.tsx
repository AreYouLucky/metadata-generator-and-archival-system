import { Head, Link } from '@inertiajs/react';
import { ClipboardCheck, Cpu, Globe, Wallet } from 'lucide-react';
import FilmStripStats from '@/components/all/film-strip-stats';
import type { FilmStripTile } from '@/components/all/film-strip-stats';
import PinePage from '@/components/all/pine-page';
import { formatCost, formatNumber } from '@/lib/utilities';
import { overview } from '@/routes/admin';
import { index as approvals } from '@/routes/admin/approvals';
import { index as usage } from '@/routes/admin/usage';
import { home as catalogue } from '@/routes/catalogue';
import { index as records } from '@/routes/records';
import type { ProcessingStatus } from '@/types/records';
import type { EncoderUsage, UsageNumbers } from '@/types/usage';
import OverviewPending from './partials/overview-pending';
import OverviewProcessing from './partials/overview-processing';
import OverviewUsage from './partials/overview-usage';

type Props = {
    pending: {
        count: number;
        oldest: {
            id: string;
            title: string;
            creator: string | null;
            submitted_at: string | null;
        }[];
    };
    processing: {
        queued: number;
        running: number;
        failed: number;
        active: {
            id: string;
            title: string;
            creator: string | null;
            processing_status: ProcessingStatus;
            created_at: string | null;
        }[];
    };
    published: number;
    usage: {
        from: string;
        to: string;
        totals: UsageNumbers;
        top_encoders: EncoderUsage[];
    };
};

/**
 * Admin overview: what needs a decision, what is processing, and AI usage
 * this month.
 */
export default function Overview({
    pending,
    processing,
    published,
    usage: month,
}: Props) {
    const tiles: FilmStripTile[] = [
        {
            label: 'Waiting for approval',
            value: formatNumber(pending.count),
            hint: 'Open the approval queue',
            icon: ClipboardCheck,
            href: approvals(),
        },
        {
            label: 'Processing now',
            value: formatNumber(processing.queued + processing.running),
            hint:
                processing.failed > 0
                    ? `${formatNumber(processing.failed)} failed`
                    : 'Nothing has failed',
            icon: Cpu,
            href: records({ query: { processing_status: 'processing' } }),
        },
        {
            label: 'On the public catalogue',
            value: formatNumber(published),
            hint: 'See what viewers see',
            icon: Globe,
            href: catalogue(),
            external: true,
        },
        {
            label: 'Estimated cost this month',
            value: formatCost(month.totals.cost),
            hint: `${formatNumber(month.totals.minutes, 1)} transcription minutes`,
            icon: Wallet,
            href: usage(),
        },
    ];

    return (
        <>
            <Head title="Overview" />
            <PinePage>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <header className="grid gap-4">
                        <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                            Overview
                        </h1>
                        <p className="text-base text-pine-100/80">
                            Approvals, processing and usage across the archive.
                        </p>
                    </header>
                    <Link
                        href={approvals()}
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
                    >
                        <ClipboardCheck className="size-4" aria-hidden />
                        Open approvals
                    </Link>
                </div>

                <FilmStripStats tiles={tiles} label="Across the archive" />

                <div className="grid gap-8 lg:grid-cols-2">
                    <OverviewPending items={pending.oldest} />
                    <OverviewProcessing
                        queued={processing.queued}
                        running={processing.running}
                        failed={processing.failed}
                        items={processing.active}
                    />
                    <div className="lg:col-span-2">
                        <OverviewUsage
                            from={month.from}
                            to={month.to}
                            totals={month.totals}
                            topEncoders={month.top_encoders}
                        />
                    </div>
                </div>
            </PinePage>
        </>
    );
}

Overview.layout = {
    breadcrumbs: [{ title: 'Overview', href: overview() }],
};
