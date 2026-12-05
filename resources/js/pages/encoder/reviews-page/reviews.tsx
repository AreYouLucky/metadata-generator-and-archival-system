import { Head, Link } from '@inertiajs/react';
import { FilePen } from 'lucide-react';
import ListSearch from '@/components/all/list-search';
import PinePage from '@/components/all/pine-page';
import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import { index as records } from '@/routes/records';
import { index } from '@/routes/reviews';
import type { Paginated } from '@/types/pagination';
import type { PendingReviewItem } from '@/types/reviews';
import ReviewRow from './partials/review-row';

type Props = {
    records: Paginated<PendingReviewItem>;
    filters: { q: string };
    showCreator: boolean;
};

const DRAFTS_LINK =
    'inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * Your videos submitted for approval, oldest first (admins use the approval
 * queue instead). Open one to see it in the workspace.
 */
export default function Reviews({
    records: page,
    filters,
    showCreator,
}: Props) {
    const drafts = records({ query: { review_status: 'draft' } });

    return (
        <>
            <Head title="Pending reviews" />
            <PinePage>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <header className="grid max-w-3xl gap-4">
                        <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                            Pending reviews
                        </h1>
                        <p className="text-base leading-relaxed text-pine-100/80">
                            {showCreator
                                ? 'Videos submitted for approval, oldest first.'
                                : 'Your videos waiting for an admin to approve them, oldest first.'}{' '}
                            <span className="font-semibold text-white tabular-nums">
                                {formatNumber(page.total)}
                            </span>{' '}
                            waiting.
                        </p>
                    </header>
                    <Link href={drafts} className={DRAFTS_LINK}>
                        <FilePen className="size-4" aria-hidden />
                        Drafts to submit
                    </Link>
                </div>

                <ListSearch
                    url={index.url()}
                    initial={filters.q}
                    label="Search titles"
                />

                {page.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            {filters.q
                                ? 'No submitted videos match'
                                : 'Nothing is waiting'}
                        </p>
                        <p className="mt-3 text-sm text-pine-200/80">
                            {filters.q
                                ? 'Try another title, or clear the search.'
                                : 'Videos appear here once you submit them for approval.'}
                        </p>
                    </div>
                ) : (
                    <ul className="theme-butter divide-y divide-pine-950/10 overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                        {page.data.map((record) => (
                            <ReviewRow
                                key={record.id}
                                record={record}
                                showCreator={showCreator}
                            />
                        ))}
                    </ul>
                )}

                <SimplePagination page={page} />
            </PinePage>
        </>
    );
}

Reviews.layout = {
    breadcrumbs: [{ title: 'Pending reviews', href: index() }],
};
