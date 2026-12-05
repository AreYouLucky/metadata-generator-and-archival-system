import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { index } from '@/routes/admin/users';
import type { UserRole } from '@/types/auth';
import type { UserFilters } from '@/types/users';

const ROLES: { value: UserRole | null; label: string }[] = [
    { value: null, label: 'Everyone' },
    { value: 'admin', label: 'Admins' },
    { value: 'encoder', label: 'Encoders' },
    { value: 'user', label: 'Viewers' },
];

/**
 * Search by name or email (debounced) and role chips, on pine, kept in the
 * query string.
 */
export default function UsersFilters({ filters }: { filters: UserFilters }) {
    const [search, setSearch] = useState(filters.q);
    const firstRender = useRef(true);

    const apply = (changes: Partial<UserFilters>) => {
        const next = { ...filters, q: search, ...changes };

        router.get(
            index.url(),
            Object.fromEntries(
                Object.entries(next).filter(
                    ([, value]) => value !== null && value !== '',
                ),
            ),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;

            return;
        }

        const timer = setTimeout(() => apply({ q: search }), 350);

        return () => clearTimeout(timer);
        // Only the search text triggers the debounced visit.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    return (
        <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-80">
                <Search
                    className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-butter-200"
                    aria-hidden
                />
                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name or email"
                    aria-label="Search users"
                    className="h-11 w-full rounded-full border border-white/15 bg-white/6 pr-4 pl-11 text-sm text-white transition placeholder:text-pine-200/60 hover:border-white/25 focus:border-butter-200/60 focus:bg-white/10 focus:outline-none"
                />
            </div>
            <nav aria-label="Role" className="flex flex-wrap gap-2">
                {ROLES.map((role) => {
                    const active = (filters.role ?? null) === role.value;

                    return (
                        <button
                            key={role.label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => apply({ role: role.value })}
                            className={cn(
                                'inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                active
                                    ? 'border-white bg-white text-pine-950'
                                    : 'border-white/15 text-pine-50 hover:border-white/35 hover:bg-white/10',
                            )}
                        >
                            {role.label}
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
