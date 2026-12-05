import { router } from '@inertiajs/react';
import { X } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { formatEnumLabel } from '@/lib/utilities';
import { index } from '@/routes/admin/logs';
import type { LogFilters, LogType } from '@/types/logs';

const ALL = 'all';

const LOGS: { value: LogType; label: string }[] = [
    { value: 'audit', label: 'Archive activity' },
    { value: 'access', label: 'Views & downloads' },
];

type Props = {
    filters: LogFilters;
    /** The actions the current log can hold. */
    actions: string[];
};

/**
 * Switch between the audit and access logs, and filter by action, on pine.
 * Switching logs clears the action, as each log has its own. A record filter
 * (from the workspace's "Access log") stays until cleared.
 */
export default function LogsFilters({ filters, actions }: Props) {
    const visit = (next: LogFilters) =>
        router.get(
            index.url(),
            {
                type: next.type,
                ...(next.action ? { action: next.action } : {}),
                ...(next.record ? { record: next.record.id } : {}),
            },
            { preserveScroll: true, replace: true },
        );

    return (
        <div className="flex flex-wrap items-center gap-3">
            <div
                role="radiogroup"
                aria-label="Log"
                className="inline-flex rounded-full border border-white/15 bg-pine-950/40 p-1"
            >
                {LOGS.map((log) => {
                    const active = filters.type === log.value;

                    return (
                        <button
                            key={log.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() =>
                                !active &&
                                visit({
                                    type: log.value,
                                    action: null,
                                    record: filters.record,
                                })
                            }
                            className={cn(
                                'h-9 rounded-full px-5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                active
                                    ? 'bg-white text-pine-950'
                                    : 'text-pine-50 hover:bg-white/10',
                            )}
                        >
                            {log.label}
                        </button>
                    );
                })}
            </div>

            <Select
                value={filters.action ?? ALL}
                onValueChange={(value) =>
                    visit({
                        ...filters,
                        action: value === ALL ? null : value,
                    })
                }
            >
                <SelectTrigger
                    className="w-56 rounded-full border-white/15 bg-white/5 px-4 hover:border-white/25 data-[size=default]:h-11"
                    aria-label="Action"
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={ALL}>All actions</SelectItem>
                    {actions.map((action) => (
                        <SelectItem key={action} value={action}>
                            {formatEnumLabel(action)}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {filters.record && (
                <button
                    type="button"
                    className="inline-flex h-11 max-w-xs items-center gap-2 rounded-full border border-butter-200/50 bg-butter-200/10 pr-3 pl-4 text-sm font-medium text-butter-100 transition hover:bg-butter-200/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    aria-label={`Showing ${filters.record.title ?? 'a deleted record'}; show every record`}
                    onClick={() => visit({ ...filters, record: null })}
                >
                    <span className="truncate">
                        {filters.record.title ?? 'Deleted record'}
                    </span>
                    <X className="size-4 shrink-0" aria-hidden />
                </button>
            )}
        </div>
    );
}
