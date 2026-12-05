import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { useDeleteLookup, useUpdateLookup } from '@/hooks/use-lookups';
import { getErrorMessage } from '@/lib/utilities';
import type { LookupItem, LookupKind } from '@/types/lookups';
import LookupFormDialog from './lookup-form-dialog';

type Props = {
    kind: LookupKind;
    item: LookupItem;
    noun: string;
    /** Records on the most-used item, to size this one's usage bar. */
    mostUsed: number;
};

/**
 * One genre or video type on the white list: its position, name and slug,
 * how many records use it (with a bar against the most-used one), then
 * rename, or delete while no record uses it.
 */
export default function LookupRow({ kind, item, noun, mostUsed }: Props) {
    const [confirming, setConfirming] = useState(false);
    const update = useUpdateLookup(kind);
    const remove = useDeleteLookup(kind);
    const inUse = item.records_count > 0;

    const confirmDelete = () =>
        remove.mutate(item.id, {
            onSuccess: () => {
                setConfirming(false);
                toast.success(`Deleted ${item.name}.`);
            },
            onError: (error) => toast.error(getErrorMessage(error)),
        });

    return (
        <li className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-pine-50/60">
            <span
                className="grid size-10 shrink-0 place-items-center rounded-full bg-pine-900 font-display text-lg leading-none font-black text-butter-200 tabular-nums"
                title={`Position ${item.sort_order}`}
            >
                {item.sort_order}
            </span>
            <div className="grid min-w-0 flex-1 gap-1.5">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className="font-semibold text-pine-950">
                        {item.name}
                    </span>
                    <span className="font-mono text-xs text-pine-500">
                        {item.slug}
                    </span>
                </p>
                <div
                    className="h-1.5 max-w-xs overflow-hidden rounded-full bg-pine-950/10"
                    aria-hidden
                >
                    <div
                        className="h-full rounded-full bg-pine-600"
                        style={{
                            width: `${mostUsed > 0 ? (item.records_count / mostUsed) * 100 : 0}%`,
                        }}
                    />
                </div>
            </div>
            <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium tabular-nums ${inUse ? 'bg-butter-200 text-pine-900' : 'bg-pine-100 text-pine-600'}`}
            >
                {item.records_count === 1
                    ? '1 record'
                    : `${item.records_count} records`}
            </span>
            <div className="flex shrink-0 items-center gap-1">
                <LookupFormDialog
                    trigger={
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-9 rounded-full text-pine-700 hover:bg-pine-950/5 hover:text-pine-950"
                            aria-label={`Rename ${item.name}`}
                        >
                            <Pencil aria-hidden />
                        </Button>
                    }
                    heading={`Edit ${noun}`}
                    submitLabel="Save"
                    pending={update.isPending}
                    initial={{ name: item.name, sort_order: item.sort_order }}
                    onSubmit={(values) =>
                        update
                            .mutateAsync({ id: item.id, ...values })
                            .then(() => toast.success('Saved.'))
                    }
                />
                <Dialog open={confirming} onOpenChange={setConfirming}>
                    <DialogTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-9 rounded-full text-red-600 hover:bg-red-50 hover:text-red-700 disabled:text-pine-950/25"
                            disabled={inUse}
                            title={
                                inUse
                                    ? 'Records use it, so it cannot be deleted. Rename it instead.'
                                    : `Delete ${item.name}`
                            }
                            aria-label={`Delete ${item.name}`}
                        >
                            <Trash2 aria-hidden />
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Delete {item.name}?</DialogTitle>
                            <DialogDescription>
                                No record uses it, so it can be removed for
                                good.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button variant="ghost">Cancel</Button>
                            </DialogClose>
                            <Button
                                variant="destructive"
                                disabled={remove.isPending}
                                onClick={confirmDelete}
                            >
                                {remove.isPending && <Spinner />}
                                Delete
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </li>
    );
}
