import { Link, usePage } from '@inertiajs/react';
import BrandLogo from '@/components/all/brand-logo';
import { dashboard, home, login, register } from '@/routes';
import { WELCOME_SECTIONS } from './welcome-sections';

type Props = {
    canRegister: boolean;
};

const LINK_CLASS = 'text-white/65 transition-colors hover:text-butter-200';

/**
 * Page footer: the links, then the promise set huge in butter across the
 * bottom. Positioned (`relative`) so it paints above the sticky folds.
 */
export default function WelcomeFooter({ canRegister }: Props) {
    const { auth, name } = usePage().props;

    return (
        <footer className="relative mt-6 snap-end overflow-hidden rounded-3xl border border-white/10 bg-pine-950 px-6 py-12 text-white sm:p-14 lg:mt-10 lg:scroll-mb-10 lg:p-16">
            <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-[2fr_1fr_1fr]">
                <div className="col-span-2 max-w-sm space-y-4 lg:col-span-1">
                    <Link href={home()} className="inline-flex">
                        <BrandLogo
                            variant="horizontal"
                            tone="white"
                            alt={name}
                            className="h-11"
                        />
                    </Link>
                    <p className="text-sm leading-relaxed text-white/65">
                        We help you describe each recording, protect it and find
                        it again, years from now.
                    </p>
                </div>

                <nav aria-label="Explore" className="space-y-3 text-sm">
                    <h2 className="font-display text-lg font-extrabold text-butter-200">
                        Explore
                    </h2>
                    <ul className="space-y-2">
                        {WELCOME_SECTIONS.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    className={LINK_CLASS}
                                >
                                    {section.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <nav aria-label="Account" className="space-y-3 text-sm">
                    <h2 className="font-display text-lg font-extrabold text-butter-200">
                        Account
                    </h2>
                    <ul className="space-y-2">
                        {auth.user ? (
                            <li>
                                <Link href={dashboard()} className={LINK_CLASS}>
                                    Dashboard
                                </Link>
                            </li>
                        ) : (
                            <>
                                <li>
                                    <Link href={login()} className={LINK_CLASS}>
                                        Log in
                                    </Link>
                                </li>
                                {canRegister && (
                                    <li>
                                        <Link
                                            href={register()}
                                            className={LINK_CLASS}
                                        >
                                            Create account
                                        </Link>
                                    </li>
                                )}
                            </>
                        )}
                    </ul>
                </nav>
            </div>

            <p
                aria-hidden
                className="mt-20 text-butter-gradient font-display text-[16vw] leading-[0.8] font-black tracking-tight uppercase select-none lg:text-[13vw]"
            >
                Remembered.
            </p>

            <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row sm:items-center sm:justify-between">
                <p>
                    © {new Date().getFullYear()} {name}
                </p>
                <p>Nothing is shared until a person has reviewed it.</p>
            </div>
        </footer>
    );
}
