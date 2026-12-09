import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { index } from '@/routes/documents';
import type { DocumentKind } from '@/types/documents';

type Props = {
    kind: DocumentKind | '';
    search: string;
};

const OPTIONS: { value: DocumentKind | ''; label: string }[] = [
    { value: '', label: 'All' },
    { value: 'article', label: 'Articles' },
    { value: 'minutes', label: 'Minutes' },
];

/** All / Articles / Minutes, kept in the query string with the search. */
export default function DocumentKindFilter({ kind, search }: Props) {
    return (
        <nav aria-label="Document type" className="flex gap-2">
            {OPTIONS.map((option) => (
                <Link
                    key={option.label}
                    href={index({
                        query: {
                            ...(search ? { q: search } : {}),
                            ...(option.value ? { kind: option.value } : {}),
                        },
                    })}
                    preserveScroll
                    aria-current={kind === option.value ? 'page' : undefined}
                    className={cn(
                        'inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                        kind === option.value
                            ? 'border-white bg-white text-pine-950'
                            : 'border-white/20 text-white hover:border-white/50',
                    )}
                >
                    {option.label}
                </Link>
            ))}
        </nav>
    );
}
