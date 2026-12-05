import DashboardCard from '@/components/all/dashboard-card';
import { formatCost, formatDate, formatNumber } from '@/lib/utilities';
import { index as usage } from '@/routes/admin/usage';
import type { EncoderUsage, UsageNumbers } from '@/types/usage';

type Props = {
    from: string;
    to: string;
    totals: UsageNumbers;
    topEncoders: EncoderUsage[];
};

/**
 * This month's AI usage: transcription minutes, LLM tokens and estimated
 * cost, then the encoders using the most, each with a bar against the top
 * spender.
 */
export default function OverviewUsage({
    from,
    to,
    totals,
    topEncoders,
}: Props) {
    const figures = [
        [formatNumber(totals.minutes, 1), 'transcription minutes'],
        [
            formatNumber(totals.input_tokens + totals.output_tokens),
            'LLM tokens',
        ],
        [formatCost(totals.cost), 'estimated cost'],
    ] as const;
    const highest = Math.max(...topEncoders.map((row) => row.cost), 0);

    return (
        <DashboardCard
            title="AI usage this month"
            meta={`${formatDate(from)} – ${formatDate(to)}`}
            action={{ label: 'Usage details', href: usage() }}
        >
            <dl className="grid gap-4 sm:grid-cols-3">
                {figures.map(([value, label]) => (
                    <div
                        key={label}
                        className="grid gap-1 rounded-xl bg-pine-50 px-5 py-4"
                    >
                        <dt className="order-2 text-xs text-pine-600">
                            {label}
                        </dt>
                        <dd className="font-display text-4xl leading-none font-black text-pine-950 tabular-nums">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>

            {topEncoders.length > 0 && (
                <div className="grid gap-3">
                    <h3 className="text-xs font-medium text-pine-600">
                        Top encoders by cost
                    </h3>
                    <ul className="grid gap-3">
                        {topEncoders.map((row) => (
                            <li
                                key={row.user_id ?? 'deleted'}
                                className="grid gap-1.5 text-sm"
                            >
                                <div className="flex justify-between gap-3 tabular-nums">
                                    <span className="font-medium">
                                        {row.name}
                                    </span>
                                    <span className="text-pine-600">
                                        {formatNumber(row.minutes, 1)} min ·{' '}
                                        <span className="font-semibold text-pine-950">
                                            {formatCost(row.cost)}
                                        </span>
                                    </span>
                                </div>
                                <div
                                    className="h-1.5 overflow-hidden rounded-full bg-pine-950/10"
                                    aria-hidden
                                >
                                    <div
                                        className="h-full rounded-full bg-pine-700"
                                        style={{
                                            width: `${highest > 0 ? (row.cost / highest) * 100 : 0}%`,
                                        }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </DashboardCard>
    );
}
