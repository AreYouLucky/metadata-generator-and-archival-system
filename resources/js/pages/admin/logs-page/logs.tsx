import { Head } from '@inertiajs/react';
import PinePage from '@/components/all/pine-page';
import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import { index } from '@/routes/admin/logs';
import type { LogEntry, LogFilters } from '@/types/logs';
import type { Paginated } from '@/types/pagination';
import LogRow from './partials/log-row';
import LogsFilters from './partials/logs-filters';

type Props = {
    logs: Paginated<LogEntry>;
    filters: LogFilters;
    actions: string[];
};

const HEAD_CELL = 'px-5 py-4 font-medium';

/**
 * Admin-only: what happened to each video (archive activity) and who viewed
 * or downloaded it, newest first. Both logs are append-only.
 */
export default function Logs({ logs, filters, actions }: Props) {
    const isAccess = filters.type === 'access';

    return (
        <>
            <Head title="Logs" />
            <PinePage>
                <header className="grid max-w-3xl gap-4">
                    <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                        Logs
                    </h1>
                    <p className="text-base leading-relaxed text-pine-100/80">
                        Archive activity (uploads, reviews, checksums, exports)
                        and who viewed or downloaded each video. Entries are
                        never edited or removed.{' '}
                        <span className="font-semibold text-white tabular-nums">
                            {formatNumber(logs.total)}
                        </span>{' '}
                        {logs.total === 1 ? 'entry' : 'entries'}.
                    </p>
                </header>

                <LogsFilters filters={filters} actions={actions} />

                {logs.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            No entries
                        </p>
                        <p className="mt-3 text-sm text-pine-200/80">
                            {filters.action || filters.record
                                ? 'Nothing matches these filters.'
                                : isAccess
                                  ? 'Views and downloads are logged here as they happen.'
                                  : 'Archive activity is logged here as it happens.'}
                        </p>
                    </div>
                ) : (
                    <div className="theme-butter overflow-x-auto rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                        <table className="w-full text-sm">
                            <thead className="border-b border-pine-950/10 bg-pine-50 text-left text-xs text-pine-600">
                                <tr>
                                    <th scope="col" className={HEAD_CELL}>
                                        When
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Action
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Video
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        By
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        {isAccess ? 'IP address' : 'Notes'}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-pine-950/10">
                                {logs.data.map((log) => (
                                    <LogRow
                                        key={log.id}
                                        log={log}
                                        isAccess={isAccess}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <SimplePagination page={logs} />
            </PinePage>
        </>
    );
}

Logs.layout = {
    breadcrumbs: [{ title: 'Logs', href: index() }],
};
