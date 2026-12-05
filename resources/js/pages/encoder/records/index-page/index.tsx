import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import PinePage from '@/components/all/pine-page';
import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import { create, index } from '@/routes/records';
import type { Paginated } from '@/types/pagination';
import type { RecordFilters, RecordListItem } from '@/types/records';
import RecordsFilters from './partials/records-filters';
import RecordsTable from './partials/records-table';

type Props = {
    records: Paginated<RecordListItem>;
    filters: RecordFilters;
    showCreator: boolean;
};

/**
 * The record list: every record for admins, an encoder's own otherwise.
 * Review-status shortcuts, search and filters above a table with each
 * video's thumbnail, status and row actions.
 */
export default function Index({ records, filters, showCreator }: Props) {
    const filtered =
        filters.q !== '' ||
        filters.processing_status !== null ||
        filters.review_status !== null ||
        filters.flag !== null;

    return (
        <>
            <Head title="Records" />
            <PinePage>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <header className="grid gap-4">
                        <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                            Records
                        </h1>
                        <p className="text-base text-pine-100/80">
                            {showCreator
                                ? 'Every record in the archive, from all encoders.'
                                : 'The videos you have added to the archive.'}{' '}
                            <span className="font-semibold text-white tabular-nums">
                                {formatNumber(records.total)}
                            </span>{' '}
                            {filtered ? 'match' : 'in total'}.
                        </p>
                    </header>
                    <Link
                        href={create()}
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
                    >
                        <Plus className="size-4" aria-hidden />
                        New record
                    </Link>
                </div>

                <RecordsFilters filters={filters} />

                {records.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            {filtered
                                ? 'No records match these filters'
                                : 'No records yet'}
                        </p>
                        <p className="mt-3 text-sm text-pine-200/80">
                            {filtered
                                ? 'Try a different search or clear the filters.'
                                : 'Upload a video to transcribe it and generate its metadata.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        <RecordsTable
                            records={records.data}
                            showCreator={showCreator}
                        />
                        <SimplePagination page={records} />
                    </div>
                )}
            </PinePage>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Records', href: index() }],
};
