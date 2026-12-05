import { Link, router, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import BrandLogo from '@/components/all/brand-logo';
import { cn } from '@/lib/utils';
import { dashboard, login, logout, register } from '@/routes';
import { browse, home } from '@/routes/catalogue';
import { edit as profile } from '@/routes/profile';

const NAV_ITEM =
    'rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * The catalogue's header: logo, Home and Browse, a search box (to
 * /browse?q=) and the account links.
 */
export default function CatalogueHeader() {
    const { auth, name, canRegister } = usePage().props;
    const { component } = usePage();
    const [query, setQuery] = useState('');
    const isStaff =
        auth.user?.role === 'admin' || auth.user?.role === 'encoder';

    const links = [
        {
            label: 'Home',
            href: home(),
            active: component.startsWith('user/home-page'),
        },
        {
            label: 'Browse',
            href: browse(),
            active: component.startsWith('user/browse-page'),
        },
    ];

    const search = (event: FormEvent) => {
        event.preventDefault();
        router.get(browse.url(), query.trim() ? { q: query.trim() } : {});
    };

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-pine-900/85 backdrop-blur-xl">
            <div className="flex h-18 items-center gap-4 px-5 sm:px-10 lg:h-20 lg:gap-8 lg:px-14 2xl:px-20">
                <Link href={home()} className="flex shrink-0 items-center">
                    <BrandLogo
                        variant="mark"
                        tone="white"
                        alt={name}
                        className="size-9 md:hidden"
                    />
                    <BrandLogo
                        variant="compact"
                        tone="white"
                        alt={name}
                        className="hidden h-9 md:block"
                    />
                </Link>

                <nav aria-label="Catalogue" className="hidden gap-1 sm:flex">
                    {links.map((link) => (
                        <Link
                            key={link.label}
                            href={link.href}
                            aria-current={link.active ? 'page' : undefined}
                            className={cn(
                                NAV_ITEM,
                                link.active
                                    ? 'bg-white text-pine-950'
                                    : 'text-pine-100 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <form
                    onSubmit={search}
                    role="search"
                    className="relative ml-auto w-full max-w-xs xl:max-w-sm 2xl:max-w-md"
                >
                    <Search
                        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-butter-200"
                        aria-hidden
                    />
                    <input
                        type="search"
                        value={query}
                        maxLength={100}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search the archive"
                        aria-label="Search the archive"
                        className="h-11 w-full rounded-full border border-white/15 bg-white/6 pr-4 pl-11 text-sm text-white transition placeholder:text-pine-200/60 hover:border-white/25 focus:border-butter-200/60 focus:bg-white/10 focus:outline-none"
                    />
                </form>

                <div className="flex shrink-0 items-center gap-1">
                    {auth.user ? (
                        <>
                            <Link
                                href={isStaff ? dashboard() : profile()}
                                className={cn(
                                    NAV_ITEM,
                                    'hidden text-pine-100 hover:bg-white/10 hover:text-white md:inline-flex',
                                )}
                            >
                                {isStaff ? 'Workspace' : 'Account'}
                            </Link>
                            <Link
                                href={logout()}
                                as="button"
                                className={cn(
                                    NAV_ITEM,
                                    'border border-white/20 text-white hover:bg-white hover:text-pine-950',
                                )}
                            >
                                Log out
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link
                                href={login()}
                                className={cn(
                                    NAV_ITEM,
                                    'text-pine-100 hover:bg-white/10 hover:text-white',
                                )}
                            >
                                Log in
                            </Link>
                            {canRegister && (
                                <Link
                                    href={register()}
                                    className={cn(
                                        NAV_ITEM,
                                        'hidden bg-white text-pine-950 hover:bg-pine-50 sm:inline-flex',
                                    )}
                                >
                                    Create account
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
