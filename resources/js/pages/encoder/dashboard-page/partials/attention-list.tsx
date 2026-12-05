import { Link } from '@inertiajs/react';
import { AlertTriangle, MessageSquareWarning } from 'lucide-react';
import { formatTimeAgo } from '@/lib/utilities';
import { show } from '@/routes/records';
import type { DashboardAttentionItem } from '@/types/dashboard';
import DashboardCard from '@/components/all/dashboard-card';

const REASONS = {
    failed: {
        label: 'Processing failed',
        icon: AlertTriangle,
        tone: 'bg-red-100 text-red-700',
    },
    changes_requested: {
        label: 'Changes requested',
        icon: MessageSquareWarning,
        tone: 'bg-butter-200 text-pine-900',
    },
} as const;

/**
 * Records waiting on the encoder: a failed pipeline to retry, or an admin's
 * request for changes.
 */
export default function AttentionList({
    items,
}: {
    items: DashboardAttentionItem[];
}) {
    return (
        <DashboardCard title="Needs attention">
            {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    All clear. Nothing has failed and no changes were requested.
                </p>
            ) : (
                <ul className="divide-y divide-pine-950/10">
                    {items.map((item) => {
                        const reason = REASONS[item.reason];

                        return (
                            <li
                                key={item.id}
                                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                            >
                                <span
                                    className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg ${reason.tone}`}
                                >
                                    <reason.icon
                                        className="size-4"
                                        aria-hidden
                                    />
                                </span>
                                <div className="min-w-0">
                                    <Link
                                        href={show(item.id)}
                                        className="line-clamp-1 text-sm font-semibold decoration-pine-700/50 underline-offset-4 hover:underline"
                                    >
                                        {item.title}
                                    </Link>
                                    <p className="text-xs text-muted-foreground">
                                        {reason.label}
                                        {item.creator && ` · ${item.creator}`}
                                        {' · '}
                                        {formatTimeAgo(item.updated_at)}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </DashboardCard>
    );
}
