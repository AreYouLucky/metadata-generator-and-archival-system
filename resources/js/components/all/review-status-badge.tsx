import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ReviewStatus } from '@/types/records';

/** Each status's label and dot colour (the dashboard pipeline's, on pine). */
const STATUSES: Record<ReviewStatus, { label: string; dot: string }> = {
    draft: { label: 'Draft', dot: 'bg-slate-400 pine:bg-white/50' },
    submitted: { label: 'Submitted', dot: 'bg-sky-500 pine:bg-butter-200' },
    approved: { label: 'Approved', dot: 'bg-emerald-500 pine:bg-emerald-400' },
    rejected: { label: 'Rejected', dot: 'bg-red-500 pine:bg-red-400' },
    changes_requested: {
        label: 'Changes requested',
        dot: 'bg-amber-400 pine:bg-orange-300',
    },
};

/**
 * Where a record stands in the review workflow: its label with a coloured
 * dot.
 */
export default function ReviewStatusBadge({
    status,
}: {
    status: ReviewStatus;
}) {
    const { label, dot } = STATUSES[status];

    return (
        <Badge variant="outline" className="gap-1.5">
            <span aria-hidden className={cn('size-1.5 rounded-full', dot)} />
            {label}
        </Badge>
    );
}
