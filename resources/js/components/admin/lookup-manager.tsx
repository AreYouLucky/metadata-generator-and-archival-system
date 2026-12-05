import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import PinePage from '@/components/all/pine-page';
import { useCreateLookup } from '@/hooks/use-lookups';
import { formatNumber } from '@/lib/utilities';
import type { LookupItem, LookupKind } from '@/types/lookups';
import LookupFormDialog from './partials/lookup-form-dialog';
import LookupRow from './partials/lookup-row';

type Props = {
    kind: LookupKind;
    items: LookupItem[];
    title: string;
    description: string;
    /** Singular, lower case: "genre", "video type". */
    noun: string;
};

/**
 * An admin-managed lookup list (genres, video types) on a pine page: add,
 * rename, reorder, and delete while unused. The list sits on a white card in
 * its set order.
 */
export default function LookupManager({
    kind,
    items,
    title,
    description,
    noun,
}: Props) {
    const create = useCreateLookup(kind);
    const mostUsed = Math.max(...items.map((item) => item.records_count), 0);

    return (
        <PinePage>
            <div className="flex flex-wrap items-end justify-between gap-6">
                <header className="grid max-w-3xl gap-4">
                    <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                        {title}
                    </h1>
                    <p className="text-base leading-relaxed text-pine-100/80">
                        {description}{' '}
                        <span className="font-semibold text-white tabular-nums">
                            {formatNumber(items.length)}
                        </span>{' '}
                        in the list.
                    </p>
                </header>
                <LookupFormDialog
                    trigger={
                        <button
                            type="button"
                            className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
                        >
                            <Plus className="size-4" aria-hidden />
                            New {noun}
                        </button>
                    }
                    heading={`New ${noun}`}
                    submitLabel={`Add ${noun}`}
                    pending={create.isPending}
                    onSubmit={(values) =>
                        create
                            .mutateAsync(values)
                            .then(() => toast.success(`Added ${values.name}.`))
                    }
                />
            </div>

            {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                    <p className="font-display text-3xl leading-none font-extrabold uppercase">
                        Nothing here yet
                    </p>
                    <p className="mt-3 text-sm text-pine-200/80">
                        Add the first {noun}. Encoders pick from this list in
                        the Archive panel.
                    </p>
                </div>
            ) : (
                <ol className="theme-butter divide-y divide-pine-950/10 overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                    {items.map((item) => (
                        <LookupRow
                            key={item.id}
                            kind={kind}
                            item={item}
                            noun={noun}
                            mostUsed={mostUsed}
                        />
                    ))}
                </ol>
            )}
        </PinePage>
    );
}
