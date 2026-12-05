import { Link } from '@inertiajs/react';
import SimplePagination from '@/components/all/simple-pagination';
import { formatCost, formatNumber } from '@/lib/utilities';
import { show } from '@/routes/records';
import type { Paginated } from '@/types/pagination';
import type { RecordUsage } from '@/types/usage';
import UsageTableCard from './usage-table-card';

const HEAD = 'px-6 py-3 font-medium';
const NUMBER_HEAD = `${HEAD} text-right`;
const CELL = 'px-6 py-3';
const NUMBER_CELL = `${CELL} text-right`;

/**
 * Usage per record for the range, highest cost first, paginated.
 */
export default function UsageRecordsTable({
    records,
    encoderName,
}: {
    records: Paginated<RecordUsage>;
    encoderName: string | null;
}) {
    return (
        <div className="grid gap-4">
            <UsageTableCard
                title="By record"
                meta={encoderName ? `Encoded by ${encoderName}` : undefined}
            >
                <table className="w-full text-sm">
                    <thead className="border-y border-pine-950/10 bg-pine-50 text-left text-xs text-pine-600">
                        <tr>
                            <th scope="col" className={HEAD}>
                                Record
                            </th>
                            <th scope="col" className={HEAD}>
                                Encoder
                            </th>
                            <th scope="col" className={NUMBER_HEAD}>
                                Minutes
                            </th>
                            <th scope="col" className={NUMBER_HEAD}>
                                Tokens (in / out)
                            </th>
                            <th scope="col" className={NUMBER_HEAD}>
                                Est. cost
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-pine-950/10 text-pine-800 tabular-nums">
                        {records.data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-6 py-10 text-center text-pine-600"
                                >
                                    No usage in this period.
                                </td>
                            </tr>
                        ) : (
                            records.data.map((row) => (
                                <tr
                                    key={row.record_id}
                                    className="transition-colors hover:bg-pine-50/60"
                                >
                                    <td className={`${CELL} max-w-80`}>
                                        {row.deleted ? (
                                            <span className="text-pine-600 italic">
                                                {row.title ?? 'Deleted record'}{' '}
                                                (deleted)
                                            </span>
                                        ) : (
                                            <Link
                                                href={show(row.record_id)}
                                                className="line-clamp-1 font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline"
                                            >
                                                {row.title}
                                            </Link>
                                        )}
                                        {row.accession_number && (
                                            <span className="block font-mono text-xs text-pine-600">
                                                {row.accession_number}
                                            </span>
                                        )}
                                    </td>
                                    <td className={CELL}>
                                        {row.encoder ?? '—'}
                                    </td>
                                    <td className={NUMBER_CELL}>
                                        {formatNumber(row.minutes, 1)}
                                    </td>
                                    <td className={NUMBER_CELL}>
                                        {formatNumber(row.input_tokens)} /{' '}
                                        {formatNumber(row.output_tokens)}
                                    </td>
                                    <td
                                        className={`${NUMBER_CELL} font-semibold text-pine-950`}
                                    >
                                        {formatCost(row.cost)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </UsageTableCard>
            <SimplePagination page={records} />
        </div>
    );
}
