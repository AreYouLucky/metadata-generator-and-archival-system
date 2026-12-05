import { Link } from '@inertiajs/react';
import { formatCost, formatNumber } from '@/lib/utilities';
import { cn } from '@/lib/utils';
import { index } from '@/routes/admin/usage';
import type { EncoderUsage, UsageFilters } from '@/types/usage';
import UsageTableCard from './usage-table-card';

type Props = {
    encoders: EncoderUsage[];
    filters: UsageFilters;
};

const HEAD = 'px-6 py-3 font-medium';
const NUMBER_HEAD = `${HEAD} text-right`;
const CELL = 'px-6 py-3';
const NUMBER_CELL = `${CELL} text-right`;

/**
 * Usage per encoder for the range, highest cost first. A name narrows the
 * per-record table to that encoder; the chosen one is highlighted.
 */
export default function UsageEncodersTable({ encoders, filters }: Props) {
    return (
        <UsageTableCard
            title="By encoder"
            meta={
                filters.encoder === null
                    ? 'Pick a name to see their records'
                    : undefined
            }
        >
            <table className="w-full text-sm">
                <thead className="border-y border-pine-950/10 bg-pine-50 text-left text-xs text-pine-600">
                    <tr>
                        <th scope="col" className={HEAD}>
                            Encoder
                        </th>
                        <th scope="col" className={NUMBER_HEAD}>
                            Minutes
                        </th>
                        <th scope="col" className={NUMBER_HEAD}>
                            Input tokens
                        </th>
                        <th scope="col" className={NUMBER_HEAD}>
                            Output tokens
                        </th>
                        <th scope="col" className={NUMBER_HEAD}>
                            Est. cost
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-pine-950/10 text-pine-800 tabular-nums">
                    {encoders.length === 0 ? (
                        <tr>
                            <td
                                colSpan={5}
                                className="px-6 py-10 text-center text-pine-600"
                            >
                                No usage in this period.
                            </td>
                        </tr>
                    ) : (
                        encoders.map((row) => {
                            const chosen = filters.encoder === row.user_id;

                            return (
                                <tr
                                    key={row.user_id ?? 'deleted'}
                                    className={cn(
                                        'transition-colors',
                                        chosen
                                            ? 'bg-butter-100'
                                            : 'hover:bg-pine-50/60',
                                    )}
                                >
                                    <td className={CELL}>
                                        {row.user_id === null ? (
                                            <span className="text-pine-600">
                                                {row.name}
                                            </span>
                                        ) : (
                                            <Link
                                                href={index({
                                                    query: {
                                                        from: filters.from,
                                                        to: filters.to,
                                                        encoder: row.user_id,
                                                    },
                                                })}
                                                preserveScroll
                                                aria-current={
                                                    chosen ? 'true' : undefined
                                                }
                                                className="font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline"
                                            >
                                                {row.name}
                                            </Link>
                                        )}
                                    </td>
                                    <td className={NUMBER_CELL}>
                                        {formatNumber(row.minutes, 1)}
                                    </td>
                                    <td className={NUMBER_CELL}>
                                        {formatNumber(row.input_tokens)}
                                    </td>
                                    <td className={NUMBER_CELL}>
                                        {formatNumber(row.output_tokens)}
                                    </td>
                                    <td
                                        className={`${NUMBER_CELL} font-semibold text-pine-950`}
                                    >
                                        {formatCost(row.cost)}
                                    </td>
                                </tr>
                            );
                        })
                    )}
                </tbody>
            </table>
        </UsageTableCard>
    );
}
