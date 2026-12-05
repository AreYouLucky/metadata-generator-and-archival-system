import { router } from '@inertiajs/react';
import { Download, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { exportMethod, index } from '@/routes/admin/usage';
import type { UsageFilters as Filters } from '@/types/usage';

type Props = {
    filters: Filters;
    encoderName: string | null;
};

const DATE_INPUT =
    'h-11 rounded-full border border-white/15 bg-white/6 px-4 text-sm text-white transition hover:border-white/25 focus:border-butter-200/60 focus:bg-white/10 focus:outline-none';

/**
 * Date range (this month by default), the encoder filter chip, and the CSV
 * download for the same range, on pine.
 */
export default function UsageFilters({ filters, encoderName }: Props) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);
    const query = {
        from,
        to,
        ...(filters.encoder ? { encoder: filters.encoder } : {}),
    };

    const apply = (event: FormEvent) => {
        event.preventDefault();
        router.get(index.url(), query, { preserveScroll: true });
    };

    return (
        <form onSubmit={apply} className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1.5 text-xs font-medium text-pine-200">
                From
                <input
                    type="date"
                    value={from}
                    max={to}
                    onChange={(event) => setFrom(event.target.value)}
                    className={DATE_INPUT}
                />
            </label>
            <label className="grid gap-1.5 text-xs font-medium text-pine-200">
                To
                <input
                    type="date"
                    value={to}
                    min={from}
                    onChange={(event) => setTo(event.target.value)}
                    className={DATE_INPUT}
                />
            </label>
            <button
                type="submit"
                className="h-11 rounded-full bg-white px-6 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
            >
                Show
            </button>
            {encoderName && (
                <button
                    type="button"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-butter-200/50 bg-butter-200/10 pr-3 pl-4 text-sm font-medium text-butter-100 transition hover:bg-butter-200/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    aria-label={`Showing ${encoderName}; show all encoders`}
                    onClick={() =>
                        router.get(
                            index.url(),
                            { from, to },
                            { preserveScroll: true },
                        )
                    }
                >
                    {encoderName}
                    <X className="size-4" aria-hidden />
                </button>
            )}
            <a
                href={exportMethod.url({ query })}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:ml-auto"
            >
                <Download className="size-4" aria-hidden />
                Download CSV
            </a>
        </form>
    );
}
