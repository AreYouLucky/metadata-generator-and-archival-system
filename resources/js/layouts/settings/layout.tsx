import { Link, usePage } from '@inertiajs/react';
import {
    FileCode2,
    KeyRound,
    ShieldCheck,
    UserRound,
    Youtube,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import PinePage from '@/components/all/pine-page';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { index as apiTokens } from '@/routes/api-tokens';
import { index as exportSchemas } from '@/routes/export-schemas';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import { index as youtube } from '@/routes/youtube';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        href: edit(),
        icon: UserRound,
    },
    {
        title: 'Security',
        href: editSecurity(),
        icon: ShieldCheck,
    },
];

/** Encoders and admins also keep their export schemas, API tokens and YouTube channel here. */
const encoderNavItems: NavItem[] = [
    {
        title: 'Export schemas',
        href: exportSchemas(),
        icon: FileCode2,
    },
    {
        title: 'API tokens',
        href: apiTokens(),
        icon: KeyRound,
    },
    {
        title: 'YouTube',
        href: youtube(),
        icon: Youtube,
    },
];

/**
 * Account settings on a pine page: the sections as pills on the left (a
 * scrolling row on small screens) and the current section on a white card.
 */
export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const role = usePage().props.auth.user?.role;
    const items =
        role === 'encoder' || role === 'admin'
            ? [...sidebarNavItems, ...encoderNavItems]
            : sidebarNavItems;

    return (
        <PinePage>
            <header className="grid max-w-3xl gap-4">
                <p className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                    Settings
                </p>
                <p className="text-base text-pine-100/80">
                    Manage your profile and account settings.
                </p>
            </header>

            <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
                <aside className="lg:sticky lg:top-20 lg:w-56 lg:shrink-0">
                    <nav
                        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible"
                        aria-label="Settings"
                    >
                        {items.map((item, index) => {
                            const active = isCurrentOrParentUrl(item.href);

                            return (
                                <Link
                                    key={`${toUrl(item.href)}-${index}`}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'inline-flex h-11 shrink-0 items-center gap-3 rounded-full px-4 text-sm font-medium whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                        active
                                            ? 'bg-white text-pine-950'
                                            : 'text-pine-100 hover:bg-white/10 hover:text-white',
                                    )}
                                >
                                    {item.icon && (
                                        <item.icon
                                            className={cn(
                                                'size-4',
                                                active
                                                    ? 'text-pine-700'
                                                    : 'text-butter-200',
                                            )}
                                            aria-hidden
                                        />
                                    )}
                                    {item.title}
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                <section className="theme-butter w-full max-w-3xl space-y-12 rounded-2xl border border-pine-950/10 bg-white p-6 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)] sm:p-8 lg:p-10">
                    {children}
                </section>
            </div>
        </PinePage>
    );
}
