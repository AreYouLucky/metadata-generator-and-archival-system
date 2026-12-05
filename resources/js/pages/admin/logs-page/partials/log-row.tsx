import { Link } from '@inertiajs/react';
import { formatDateTime, formatEnumLabel } from '@/lib/utilities';
import { cn } from '@/lib/utils';
import { show } from '@/routes/records';
import type { LogEntry } from '@/types/logs';
import { actionTone } from '../action-tones';

type Props = {
    log: LogEntry;
    /** Views & downloads: the details are an IP address, nobody is "Guest". */
    isAccess: boolean;
};

/**
 * One log entry on the white table: when, the action as a coloured tag, the
 * video, who did it, and the notes (or IP address).
 */
export default function LogRow({ log, isAccess }: Props) {
    return (
        <tr className="align-top transition-colors hover:bg-pine-50/60">
            <td className="px-5 py-3.5 whitespace-nowrap text-pine-600 tabular-nums">
                {formatDateTime(log.at)}
            </td>
            <td className="px-5 py-3.5">
                <span
                    className={cn(
                        'inline-flex rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap',
                        actionTone(log.action),
                    )}
                >
                    {formatEnumLabel(log.action)}
                </span>
            </td>
            <td className="max-w-xs px-5 py-3.5">
                {log.record.deleted ? (
                    <span className="block truncate text-pine-600 italic">
                        {log.record.title ?? 'Purged video'} (deleted)
                    </span>
                ) : (
                    <Link
                        href={show(log.record.id)}
                        className="block truncate font-semibold text-pine-950 decoration-pine-700/50 underline-offset-4 hover:underline"
                    >
                        {log.record.title}
                    </Link>
                )}
            </td>
            <td className="px-5 py-3.5 whitespace-nowrap">
                {log.user ? (
                    <span className="text-pine-900">{log.user}</span>
                ) : (
                    <span className="text-pine-500">
                        {isAccess ? 'Guest' : 'System'}
                    </span>
                )}
            </td>
            <td className="max-w-sm px-5 py-3.5 text-pine-700">
                <span
                    className={cn(
                        'line-clamp-2',
                        isAccess && log.details && 'font-mono text-xs',
                    )}
                >
                    {log.details ?? '—'}
                </span>
            </td>
        </tr>
    );
}
