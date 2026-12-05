/**
 * One colour per planned disposition action, shared by the filter chips (dot
 * on pine) and the table (tag on white) so the two read as one key.
 */
export const ACTION_TONES: Record<string, { dot: string; tag: string }> = {
    retain: { dot: 'bg-emerald-400', tag: 'bg-emerald-100 text-emerald-800' },
    transfer: { dot: 'bg-butter-200', tag: 'bg-butter-200 text-pine-900' },
    destroy: { dot: 'bg-red-400', tag: 'bg-red-100 text-red-800' },
    review: { dot: 'bg-white/50', tag: 'bg-pine-100 text-pine-800' },
};
