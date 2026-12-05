import { Link } from '@inertiajs/react';
import DashboardCard from '@/components/all/dashboard-card';
import ProcessingStatusBadge from '@/components/all/processing-status-badge';
import { formatTimeAgo } from '@/lib/utilities';
import { show } from '@/routes/records';
import type { ProcessingStatus } from '@/types/records';

type Props = {
    queued: number;
    running: number;
    failed: number;
    items: {
        id: string;
        title: string;
        creator: string | null;
        processing_status: ProcessingStatus;
        created_at: string | null;
    }[];
};

/**
 * The processing queue across every encoder: the counts by state, and the
 * videos in the pipeline now.
 */
export default function OverviewProcessing({
    queued,
    running,
    failed,
    items,
}: Props) {
    const counts = [
        [queued, 'queued', 'text-pine-950'],
        [running, 'running', 'text-pine-950'],
        [failed, 'failed', failed > 0 ? 'text-red-700' : 'text-pine-950'],
    ] as const;

    return (
        <DashboardCard title="Processing queue">
            <dl className="grid grid-cols-3 divide-x divide-pine-950/10 rounded-xl bg-pine-50 py-3 text-center">
                {counts.map(([count, label, tone]) => (
                    <div key={label} className="grid gap-1">
                        <dt className="order-2 text-xs text-pine-600">
                            {label}
                        </dt>
                        <dd
                            className={`font-display text-3xl leading-none font-black tabular-nums ${tone}`}
                        >
                            {count}
                        </dd>
                    </div>
                ))}
            </dl>
            {items.length === 0 ? (
                <p className="text-sm text-pine-600">Nothing is processing.</p>
            ) : (
                <ul className="divide-y divide-pine-950/10">
                    {items.map((record) => (
                        <li
                            key={record.id}
                            className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                        >
                            <div className="min-w-0">
                                <Link
                                    href={show(record.id)}
                                    className="line-clamp-1 text-sm font-semibold decoration-pine-700/50 underline-offset-4 hover:underline"
                                >
                                    {record.title}
                                </Link>
                                <p className="text-xs text-pine-600">
                                    {[
                                        record.creator,
                                        `added ${formatTimeAgo(record.created_at)}`,
                                    ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </p>
                            </div>
                            <ProcessingStatusBadge
                                status={record.processing_status}
                                className="shrink-0"
                            />
                        </li>
                    ))}
                </ul>
            )}
        </DashboardCard>
    );
}
