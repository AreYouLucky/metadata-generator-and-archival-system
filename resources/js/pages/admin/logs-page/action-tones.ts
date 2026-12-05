/**
 * Tag colours for log actions on the white table: red for losses and
 * failures, green for good outcomes, butter for hand-offs, orange for
 * changes asked for; everything else stays neutral pine.
 */
const TONES: Record<string, string> = {
    deleted: 'bg-red-100 text-red-800',
    rejected: 'bg-red-100 text-red-800',
    checksum_failed: 'bg-red-100 text-red-800',
    approved: 'bg-emerald-100 text-emerald-800',
    published: 'bg-emerald-100 text-emerald-800',
    restored: 'bg-emerald-100 text-emerald-800',
    checksum_verified: 'bg-emerald-100 text-emerald-800',
    submitted: 'bg-butter-200 text-pine-900',
    changes_requested: 'bg-orange-100 text-orange-800',
    download: 'bg-butter-200 text-pine-900',
    export: 'bg-butter-200 text-pine-900',
    exported: 'bg-butter-200 text-pine-900',
};

export function actionTone(action: string): string {
    return TONES[action] ?? 'bg-pine-100 text-pine-800';
}
