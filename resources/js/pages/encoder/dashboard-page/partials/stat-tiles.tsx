import { CheckCircle2, Clock3, FileVideo, Hourglass } from 'lucide-react';
import FilmStripStats from '@/components/all/film-strip-stats';
import type { FilmStripTile } from '@/components/all/film-strip-stats';
import { formatNumber, formatRunningTime } from '@/lib/utilities';
import { index as approvals } from '@/routes/admin/approvals';
import { index as records } from '@/routes/records';
import { index as reviews } from '@/routes/reviews';
import type { DashboardStats } from '@/types/dashboard';

/**
 * The four headline numbers as frames on a strip of film, sprockets above
 * and below. Each frame opens the list behind it.
 */
export default function StatTiles({
    stats,
    isAdmin,
}: {
    stats: DashboardStats;
    isAdmin: boolean;
}) {
    const tiles: FilmStripTile[] = [
        {
            label: isAdmin ? 'Records in the archive' : 'Your records',
            value: formatNumber(stats.total),
            hint: `${formatNumber(stats.added_this_week)} added this week`,
            icon: FileVideo,
            href: records(),
        },
        {
            label: 'Footage archived',
            value: formatRunningTime(stats.duration_seconds),
            hint: 'Total running time of the masters',
            icon: Clock3,
            href: records(),
        },
        {
            label: isAdmin ? 'Waiting for your approval' : 'Waiting for review',
            value: formatNumber(stats.review.submitted),
            hint: isAdmin ? 'Open the approval queue' : 'Submitted to an admin',
            icon: Hourglass,
            href: isAdmin ? approvals() : reviews(),
        },
        {
            label: 'Approved',
            value: formatNumber(stats.review.approved),
            hint:
                stats.total > 0
                    ? `${Math.round((stats.review.approved / stats.total) * 100)}% of all records`
                    : 'Nothing approved yet',
            icon: CheckCircle2,
            href: records({ query: { review_status: 'approved' } }),
        },
    ];

    return <FilmStripStats tiles={tiles} label="At a glance" />;
}
