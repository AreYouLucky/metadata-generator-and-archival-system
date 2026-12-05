import { Head } from '@inertiajs/react';
import {
    ArrowDownToLine,
    ArrowUpFromLine,
    AudioLines,
    Wallet,
} from 'lucide-react';
import FilmStripStats from '@/components/all/film-strip-stats';
import type { FilmStripTile } from '@/components/all/film-strip-stats';
import PinePage from '@/components/all/pine-page';
import { formatCost, formatNumber } from '@/lib/utilities';
import { index } from '@/routes/admin/usage';
import type { Paginated } from '@/types/pagination';
import type {
    DailyUsage,
    EncoderUsage,
    RecordUsage,
    UsageFilters as Filters,
    UsageNumbers,
} from '@/types/usage';
import UsageDailyChart from './partials/usage-daily-chart';
import UsageEncodersTable from './partials/usage-encoders-table';
import UsageFilters from './partials/usage-filters';
import UsageRecordsTable from './partials/usage-records-table';

type Props = {
    filters: Filters;
    totals: UsageNumbers;
    daily: DailyUsage[];
    encoders: EncoderUsage[];
    records: Paginated<RecordUsage>;
    encoderName: string | null;
};

/**
 * Admin Usage: transcription minutes, LLM tokens and estimated cost for a
 * date range, per encoder and per record, with a CSV download.
 */
export default function Usage({
    filters,
    totals,
    daily,
    encoders,
    records,
    encoderName,
}: Props) {
    const tiles: FilmStripTile[] = [
        {
            label: 'Transcription minutes',
            value: formatNumber(totals.minutes, 1),
            hint: 'Speech turned into transcripts',
            icon: AudioLines,
        },
        {
            label: 'Input tokens',
            value: formatNumber(totals.input_tokens),
            hint: 'Sent to the language model',
            icon: ArrowUpFromLine,
        },
        {
            label: 'Output tokens',
            value: formatNumber(totals.output_tokens),
            hint: 'Written by the language model',
            icon: ArrowDownToLine,
        },
        {
            label: 'Estimated cost',
            value: formatCost(totals.cost),
            hint: "From the providers' list prices",
            icon: Wallet,
        },
    ];

    return (
        <>
            <Head title="Usage" />
            <PinePage>
                <header className="grid max-w-3xl gap-4">
                    <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                        Usage
                    </h1>
                    <p className="text-base leading-relaxed text-pine-100/80">
                        AI usage per encoder and per record
                        {encoderName ? (
                            <>
                                , showing{' '}
                                <span className="font-semibold text-white">
                                    {encoderName}
                                </span>
                            </>
                        ) : null}
                        . Costs are estimates from the providers&apos; list
                        prices.
                    </p>
                </header>

                <UsageFilters filters={filters} encoderName={encoderName} />

                <FilmStripStats tiles={tiles} label="Totals for the period" />

                <UsageDailyChart days={daily} />
                <UsageEncodersTable encoders={encoders} filters={filters} />
                <UsageRecordsTable
                    records={records}
                    encoderName={encoderName}
                />
            </PinePage>
        </>
    );
}

Usage.layout = {
    breadcrumbs: [{ title: 'Usage', href: index() }],
};
