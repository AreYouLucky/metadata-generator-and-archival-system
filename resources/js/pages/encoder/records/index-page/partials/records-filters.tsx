import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { index } from '@/routes/records';
import type { RecordFilters } from '@/types/records';

const ALL = 'all';

const PROCESSING_OPTIONS = [
    ['queued', 'Queued'],
    ['processing', 'Processing'],
    ['ready', 'Ready'],
    ['failed', 'Failed'],
] as const;

/** In workflow order, each with the dashboard pipeline's colour. */
const REVIEW_OPTIONS = [
    ['draft', 'Draft', 'bg-white/50'],
    ['submitted', 'Submitted', 'bg-butter-200'],
    ['changes_requested', 'Changes requested', 'bg-orange-300'],
    ['approved', 'Approved', 'bg-emerald-400'],
    ['rejected', 'Rejected', 'bg-red-400'],
] as const;

const FLAG_OPTIONS = [
    ['embargoed', 'Embargoed'],
    ['classified', 'Classified'],
] as const;

const SORT_OPTIONS = [
    ['newest', 'Newest first'],
    ['oldest', 'Oldest first'],
    ['title', 'Title A–Z'],
] as const;

const TRIGGER =
    'rounded-full border-white/15 bg-white/5 px-4 hover:border-white/25 data-[size=default]:h-11';

/**
 * Review-status shortcuts, then search (debounced) and the other filters,
 * all kept in the query string so the list can be bookmarked and the back
 * button works.
 */
export default function RecordsFilters({
    filters,
}: {
    filters: RecordFilters;
}) {
    const [search, setSearch] = useState(filters.q);
    const firstRender = useRef(true);

    const apply = (changes: Partial<RecordFilters>) => {
        const next = { ...filters, q: search, ...changes };

        router.get(
            index.url(),
            Object.fromEntries(
                Object.entries(next).filter(
                    ([key, value]) =>
                        value !== null &&
                        value !== '' &&
                        !(key === 'sort' && value === 'newest'),
                ),
            ),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const timer = setTimeout(() => apply({ q: search }), 350);

        return () => clearTimeout(timer);
        // Only the search text triggers the debounced visit.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const chip = (active: boolean) =>
        cn(
            'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            active
                ? 'border-white bg-white text-pine-950'
                : 'border-white/15 text-pine-50 hover:border-white/35 hover:bg-white/10',
        );

    return (
        <div className="grid gap-5">
            <nav
                aria-label="Review status"
                className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0"
            >
                <button
                    type="button"
                    className={chip(filters.review_status === null)}
                    aria-pressed={filters.review_status === null}
                    onClick={() => apply({ review_status: null })}
                >
                    All records
                </button>
                {REVIEW_OPTIONS.map(([value, label, dot]) => (
                    <button
                        key={value}
                        type="button"
                        className={chip(filters.review_status === value)}
                        aria-pressed={filters.review_status === value}
                        onClick={() => apply({ review_status: value })}
                    >
                        <span
                            aria-hidden
                            className={cn('size-2 rounded-full', dot)}
                        />
                        {label}
                    </button>
                ))}
            </nav>

            <div className="flex flex-wrap items-center gap-3">
                <div className="relative w-full sm:w-80">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-butter-200"
                        aria-hidden
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search titles or accession numbers"
                        aria-label="Search records by title or accession number"
                        className="h-11 w-full rounded-full border border-white/15 bg-white/6 pr-4 pl-11 text-sm text-white transition placeholder:text-pine-200/60 hover:border-white/25 focus:border-butter-200/60 focus:bg-white/10 focus:outline-none"
                    />
                </div>

                <Select
                    value={filters.processing_status ?? ALL}
                    onValueChange={(value) =>
                        apply({
                            processing_status:
                                value === ALL
                                    ? null
                                    : (value as RecordFilters['processing_status']),
                        })
                    }
                >
                    <SelectTrigger
                        className={cn('w-44', TRIGGER)}
                        aria-label="Processing status"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>Any processing</SelectItem>
                        {PROCESSING_OPTIONS.map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select
                    value={filters.flag ?? ALL}
                    onValueChange={(value) =>
                        apply({
                            flag:
                                value === ALL
                                    ? null
                                    : (value as RecordFilters['flag']),
                        })
                    }
                >
                    <SelectTrigger
                        className={cn('w-40', TRIGGER)}
                        aria-label="Archival flags"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>Any access</SelectItem>
                        {FLAG_OPTIONS.map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select
                    value={filters.sort}
                    onValueChange={(value) =>
                        apply({ sort: value as RecordFilters['sort'] })
                    }
                >
                    <SelectTrigger
                        className={cn('w-40 sm:ml-auto', TRIGGER)}
                        aria-label="Sort"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {SORT_OPTIONS.map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
