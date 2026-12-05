import { cn } from '@/lib/utils';

export type ReviewTab =
    | 'overview'
    | 'transcript'
    | 'metadata'
    | 'archive'
    | 'visuals'
    | 'translations';

type Props = {
    active: ReviewTab;
    counts: Partial<Record<ReviewTab, number>>;
    onChange: (tab: ReviewTab) => void;
};

const TABS: { value: ReviewTab; label: string }[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'transcript', label: 'Transcript' },
    { value: 'metadata', label: 'Metadata' },
    { value: 'archive', label: 'Archive' },
    { value: 'visuals', label: 'Visuals' },
    { value: 'translations', label: 'Translations' },
];

/**
 * Switches between the review page's tables: the record overview, the
 * transcript, the AI metadata, the archival record, the key frames and the
 * translations.
 */
export default function ReviewTabBar({ active, counts, onChange }: Props) {
    return (
        <div
            role="tablist"
            aria-label="Record"
            className="flex gap-2 overflow-x-auto pb-1"
        >
            {TABS.map((tab) => (
                <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active === tab.value}
                    onClick={() => onChange(tab.value)}
                    className={cn(
                        'inline-flex shrink-0 items-center rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                        active === tab.value
                            ? 'border-white bg-white text-pine-950'
                            : 'border-white/15 text-pine-50 hover:border-white/35 hover:bg-white/10',
                    )}
                >
                    {tab.label}
                    {counts[tab.value] !== undefined && (
                        <span
                            className={cn(
                                'ml-2 text-xs tabular-nums',
                                active === tab.value
                                    ? 'text-pine-600'
                                    : 'text-butter-200',
                            )}
                        >
                            {counts[tab.value]}
                        </span>
                    )}
                </button>
            ))}
        </div>
    );
}
