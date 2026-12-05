import { Head } from '@inertiajs/react';
import PinePage from '@/components/all/pine-page';
import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import { index } from '@/routes/admin/dispositions';
import type { Option } from '@/types/archive';
import type { Paginated } from '@/types/pagination';
import DispositionFilters from './partials/disposition-filters';
import DispositionRow from './partials/disposition-row';

export type DispositionItem = {
    id: string;
    title: string;
    accession_number: string | null;
    classification: string;
    retention_period: string | null;
    disposition_date: string;
    disposition_action: string | null;
    creator: string | null;
};

type Props = {
    records: Paginated<DispositionItem>;
    filters: { action: string | null };
    actions: Option[];
};

const HEAD_CELL = 'px-5 py-4 font-medium';

/**
 * Admin-only disposition review (PROJECT_SPEC §11): records whose disposition
 * date has passed, oldest first. Nothing is destroyed automatically; open a
 * record to retain, transfer or set a new date.
 */
export default function Dispositions({ records, filters, actions }: Props) {
    return (
        <>
            <Head title="Disposition review" />
            <PinePage>
                <header className="grid max-w-3xl gap-4">
                    <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                        Disposition review
                    </h1>
                    <p className="text-base leading-relaxed text-pine-100/80">
                        Records whose retention period has ended, longest
                        overdue first. Nothing happens to them automatically:
                        review each one and record the decision in its Archival
                        tab.{' '}
                        <span className="font-semibold text-white tabular-nums">
                            {formatNumber(records.total)}
                        </span>{' '}
                        due.
                    </p>
                </header>

                <DispositionFilters actions={actions} active={filters.action} />

                {records.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            Nothing is due
                        </p>
                        <p className="mt-3 text-sm text-pine-200/80">
                            {filters.action
                                ? 'No due records have this planned action.'
                                : 'Records show up here once their disposition date passes.'}
                        </p>
                    </div>
                ) : (
                    <div className="theme-butter overflow-x-auto rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                        <table className="w-full text-sm">
                            <thead className="border-b border-pine-950/10 bg-pine-50 text-left text-xs text-pine-600">
                                <tr>
                                    <th scope="col" className={HEAD_CELL}>
                                        Due
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Record
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Retention
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Planned action
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Encoder
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-pine-950/10">
                                {records.data.map((record) => (
                                    <DispositionRow
                                        key={record.id}
                                        record={record}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <SimplePagination page={records} />
            </PinePage>
        </>
    );
}

Dispositions.layout = {
    breadcrumbs: [{ title: 'Disposition review', href: index() }],
};
