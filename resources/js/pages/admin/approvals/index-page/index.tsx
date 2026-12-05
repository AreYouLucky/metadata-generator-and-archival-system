import { Head } from '@inertiajs/react';
import ListSearch from '@/components/all/list-search';
import PinePage from '@/components/all/pine-page';
import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import { index } from '@/routes/admin/approvals';
import type { Paginated } from '@/types/pagination';
import type { ApprovalQueueItem } from '@/types/reviews';
import ApprovalRow from './partials/approval-row';

type Props = {
    records: Paginated<ApprovalQueueItem>;
    filters: { q: string };
};

/**
 * The admin review queue: every submitted record, oldest first. Open one to
 * watch it and approve, request changes or reject.
 */
export default function ApprovalsIndex({ records, filters }: Props) {
    return (
        <>
            <Head title="Approvals" />
            <PinePage>
                <header className="grid max-w-3xl gap-4">
                    <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                        Approvals
                    </h1>
                    <p className="text-base leading-relaxed text-pine-100/80">
                        Records submitted for approval, oldest first. Approved
                        records go to the public catalogue when their
                        classification and rights allow.{' '}
                        <span className="font-semibold text-white tabular-nums">
                            {formatNumber(records.total)}
                        </span>{' '}
                        waiting.
                    </p>
                </header>

                <ListSearch
                    url={index.url()}
                    initial={filters.q}
                    label="Search titles or accession numbers"
                />

                {records.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            {filters.q
                                ? 'No submitted records match'
                                : 'Nothing is waiting'}
                        </p>
                        <p className="mt-3 text-sm text-pine-200/80">
                            {filters.q
                                ? 'Try another title or accession number, or clear the search.'
                                : 'Records appear here when an encoder submits them.'}
                        </p>
                    </div>
                ) : (
                    <ul className="theme-butter divide-y divide-pine-950/10 overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                        {records.data.map((record) => (
                            <ApprovalRow key={record.id} record={record} />
                        ))}
                    </ul>
                )}

                <SimplePagination page={records} />
            </PinePage>
        </>
    );
}

ApprovalsIndex.layout = {
    breadcrumbs: [{ title: 'Approvals', href: index() }],
};
