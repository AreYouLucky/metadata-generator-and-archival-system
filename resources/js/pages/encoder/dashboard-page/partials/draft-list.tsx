import { Link } from '@inertiajs/react';
import { formatTimeAgo } from '@/lib/utilities';
import { index as records, show } from '@/routes/records';
import type { DashboardDraftItem } from '@/types/dashboard';
import DashboardCard from '@/components/all/dashboard-card';

/**
 * Processed drafts that still need checking and submitting, most recently
 * touched first: where to pick up the work.
 */
export default function DraftList({ items }: { items: DashboardDraftItem[] }) {
    return (
        <DashboardCard
            title="Ready for your review"
            action={{
                label: 'All drafts',
                href: records({ query: { review_status: 'draft' } }),
            }}
        >
            {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No processed drafts. New uploads land here once their
                    metadata is ready.
                </p>
            ) : (
                <ul className="divide-y divide-pine-950/10">
                    {items.map((item) => (
                        <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                            <Link
                                href={show(item.id)}
                                className="line-clamp-1 text-sm font-semibold decoration-pine-700/50 underline-offset-4 hover:underline"
                            >
                                {item.title}
                            </Link>
                            <p className="line-clamp-1 text-xs text-muted-foreground">
                                {[
                                    item.project,
                                    item.creator,
                                    `edited ${formatTimeAgo(item.updated_at)}`,
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </DashboardCard>
    );
}
