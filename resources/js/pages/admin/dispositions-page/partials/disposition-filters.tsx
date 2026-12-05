import { router } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { index } from '@/routes/admin/dispositions';
import type { Option } from '@/types/archive';
import { ACTION_TONES } from '../action-tones';

type Props = {
    actions: Option[];
    active: string | null;
};

/**
 * Planned-action shortcuts on pine: "Any action" plus one chip per action,
 * kept in the query string.
 */
export default function DispositionFilters({ actions, active }: Props) {
    const apply = (action: string | null) =>
        router.get(index.url(), action === null ? {} : { action }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });

    const chip = (selected: boolean) =>
        cn(
            'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            selected
                ? 'border-white bg-white text-pine-950'
                : 'border-white/15 text-pine-50 hover:border-white/35 hover:bg-white/10',
        );

    return (
        <nav
            aria-label="Planned action"
            className="-mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0"
        >
            <button
                type="button"
                className={chip(active === null)}
                aria-pressed={active === null}
                onClick={() => apply(null)}
            >
                Any action
            </button>
            {actions.map((action) => (
                <button
                    key={action.value}
                    type="button"
                    className={chip(active === action.value)}
                    aria-pressed={active === action.value}
                    onClick={() => apply(action.value)}
                >
                    <span
                        aria-hidden
                        className={cn(
                            'size-2 rounded-full',
                            ACTION_TONES[action.value]?.dot ?? 'bg-white/50',
                        )}
                    />
                    {action.label}
                </button>
            ))}
        </nav>
    );
}
