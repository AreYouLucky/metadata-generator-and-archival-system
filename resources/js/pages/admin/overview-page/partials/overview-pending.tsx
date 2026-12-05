import { Link } from '@inertiajs/react';
import { Clock3 } from 'lucide-react';
import DashboardCard from '@/components/all/dashboard-card';
import { formatDateTime, formatTimeAgo } from '@/lib/utilities';
import { index as approvals, show as review } from '@/routes/admin/approvals';

type Props = {
    items: {
        id: string;
        title: string;
        creator: string | null;
        submitted_at: string | null;
    }[];
};

/**
 * The records that have waited longest for a decision, each opening its
 * review page.
 */
export default function OverviewPending({ items }: Props) {
    return (
        <DashboardCard
            title="Oldest waiting for approval"
            action={{ label: 'All approvals', href: approvals() }}
        >
            {items.length === 0 ? (
                <p className="text-sm text-pine-600">
                    Nothing is waiting. Submitted records land here.
                </p>
            ) : (
                <ul className="divide-y divide-pine-950/10">
                    {items.map((record) => (
                        <li
                            key={record.id}
                            className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                        >
                            <div className="min-w-0">
                                <Link
                                    href={review(record.id)}
                                    className="line-clamp-1 text-sm font-semibold decoration-pine-700/50 underline-offset-4 hover:underline"
                                >
                                    {record.title}
                                </Link>
                                {record.creator && (
                                    <p className="text-xs text-pine-600">
                                        Encoded by {record.creator}
                                    </p>
                                )}
                            </div>
                            {record.submitted_at && (
                                <span
                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-butter-200 px-3 py-1 text-xs font-medium text-pine-900"
                                    title={`Submitted ${formatDateTime(record.submitted_at)}`}
                                >
                                    <Clock3 className="size-3.5" aria-hidden />
                                    {formatTimeAgo(record.submitted_at)}
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </DashboardCard>
    );
}
