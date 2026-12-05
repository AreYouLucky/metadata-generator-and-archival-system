import { Link } from '@inertiajs/react';
import ClassificationBadge from '@/components/all/classification-badge';
import { daysSince, formatDate, formatEnumLabel } from '@/lib/utilities';
import { cn } from '@/lib/utils';
import { show } from '@/routes/records';
import { ACTION_TONES } from '../action-tones';
import type { DispositionItem } from '../dispositions';

/**
 * One record past its disposition date: when it fell due and how long ago,
 * the record, its retention period, the planned action and the encoder.
 */
export default function DispositionRow({
    record,
}: {
    record: DispositionItem;
}) {
    const overdue = daysSince(record.disposition_date);

    return (
        <tr className="group align-top transition-colors hover:bg-pine-50/60">
            <td className="px-5 py-4 whitespace-nowrap">
                <span className="block font-semibold text-pine-950 tabular-nums">
                    {formatDate(record.disposition_date)}
                </span>
                <span
                    className={cn(
                        'text-xs font-medium',
                        overdue > 0 ? 'text-red-700' : 'text-pine-600',
                    )}
                >
                    {overdue > 0
                        ? `${overdue} ${overdue === 1 ? 'day' : 'days'} overdue`
                        : 'Due today'}
                </span>
            </td>
            <td className="max-w-md px-5 py-4">
                <Link
                    href={show(record.id)}
                    className="block truncate font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                >
                    {record.title}
                </Link>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-pine-600">
                    {record.accession_number && (
                        <span className="font-mono text-pine-800">
                            {record.accession_number}
                        </span>
                    )}
                    {record.classification !== 'unclassified' && (
                        <ClassificationBadge
                            classification={record.classification}
                        />
                    )}
                </span>
            </td>
            <td className="px-5 py-4 text-pine-800">
                {record.retention_period ?? '—'}
            </td>
            <td className="px-5 py-4">
                {record.disposition_action ? (
                    <span
                        className={cn(
                            'inline-flex rounded-full px-3 py-1 text-xs font-medium',
                            ACTION_TONES[record.disposition_action]?.tag ??
                                'bg-pine-100 text-pine-800',
                        )}
                    >
                        {formatEnumLabel(record.disposition_action)}
                    </span>
                ) : (
                    <span className="text-pine-500">Not set</span>
                )}
            </td>
            <td className="px-5 py-4 text-pine-800">{record.creator ?? '—'}</td>
        </tr>
    );
}
