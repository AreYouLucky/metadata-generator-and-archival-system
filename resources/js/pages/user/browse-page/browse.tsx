import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import SimplePagination from '@/components/all/simple-pagination';
import RecordGrid from '@/components/user/record-grid';
import { formatNumber } from '@/lib/utilities';
import { browse } from '@/routes/catalogue';
import type {
    CatalogueFacets,
    CatalogueFilters,
    CataloguePage,
    CatalogueSeriesOption,
} from '@/types/catalogue';
import BrowseFilters from './partials/browse-filters';
import DateTimeline from './partials/date-timeline';

type Props = {
    records: CataloguePage;
    filters: CatalogueFilters;
    facets: CatalogueFacets;
    months: { month: number; count: number }[];
    seriesOptions: CatalogueSeriesOption[];
};

/**
 * Only the filters that are set go in the URL, so links stay short and
 * shareable.
 */
function toQuery(filters: CatalogueFilters): Record<string, string | number> {
    return Object.fromEntries(
        Object.entries(filters).filter(
            ([key, value]) =>
                value !== null &&
                value !== '' &&
                !(key === 'sort' && value === 'date_desc'),
        ),
    ) as Record<string, string | number>;
}

/**
 * Browse the public catalogue: by date (year → month), event, series, genre,
 * video type, agency and region, with search and sort. Each change is a new
 * URL, so results can be bookmarked and shared.
 */
export default function Browse({
    records,
    filters,
    facets,
    months,
    seriesOptions,
}: Props) {
    const [search, setSearch] = useState(filters.q ?? '');
    const firstRender = useRef(true);

    const visit = (next: Partial<CatalogueFilters>) =>
        router.get(browse.url(), toQuery({ ...filters, ...next }), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });

    // Debounced search, like the staff lists.
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const timer = setTimeout(
            () =>
                router.get(
                    browse.url(),
                    toQuery({ ...filters, q: search.trim() || null }),
                    {
                        preserveState: true,
                        preserveScroll: true,
                        replace: true,
                    },
                ),
            350,
        );

        return () => clearTimeout(timer);
        // Only the typed text triggers this; the other filters are read as they are.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const filtered = Object.keys(toQuery(filters)).some(
        (key) => key !== 'sort',
    );

    return (
        <>
            <Head title="Browse" />
            <div className="grid gap-12">
                <div className="grid gap-8">
                    <div className="flex flex-wrap items-end justify-between gap-8 border-b border-white/15 pb-10">
                        <div className="grid gap-4">
                            <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                                Browse{' '}
                                <span className="text-butter-gradient">
                                    the archive.
                                </span>
                            </h1>
                            <p className="text-base text-pine-100/80">
                                <span className="font-semibold text-white tabular-nums">
                                    {formatNumber(records.total)}
                                </span>{' '}
                                {records.total === 1 ? 'video' : 'videos'}
                                {filtered
                                    ? ' match your filters'
                                    : ' published'}
                            </p>
                        </div>
                        <div className="relative w-full max-w-md">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-butter-200"
                                aria-hidden
                            />
                            <input
                                type="search"
                                value={search}
                                maxLength={100}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Title, description, keyword…"
                                aria-label="Search the catalogue"
                                className="h-12 w-full rounded-full border border-white/15 bg-white/6 pr-4 pl-11 text-sm text-white transition placeholder:text-pine-200/60 hover:border-white/25 focus:border-butter-200/60 focus:bg-white/10 focus:outline-none"
                            />
                        </div>
                    </div>
                    <DateTimeline
                        years={facets.years}
                        months={months}
                        year={filters.year}
                        month={filters.month}
                        onChange={(year, month) => visit({ year, month })}
                    />
                </div>

                <div className="grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] xl:gap-16">
                    <aside className="grid content-start gap-6 self-start rounded-2xl border border-white/10 bg-pine-950/40 p-6 lg:sticky lg:top-28">
                        <h2 className="font-display text-2xl leading-none font-extrabold uppercase">
                            Filter
                        </h2>
                        <BrowseFilters
                            filters={filters}
                            facets={facets}
                            seriesOptions={seriesOptions}
                            onChange={visit}
                        />
                        {filtered && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    router.get(browse.url());
                                }}
                                className="h-11 rounded-full border border-white/25 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                Clear filters
                            </button>
                        )}
                    </aside>
                    <div className="grid content-start gap-12">
                        <RecordGrid
                            records={records.data}
                            empty={
                                filtered
                                    ? 'No videos match these filters.'
                                    : 'Nothing has been published yet.'
                            }
                        />
                        <SimplePagination page={records} />
                    </div>
                </div>
            </div>
        </>
    );
}
