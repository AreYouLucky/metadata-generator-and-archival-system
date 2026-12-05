import { Link, usePage } from '@inertiajs/react';
import BrandLogo from '@/components/all/brand-logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard, home, login, register } from '@/routes';
import { useWelcomeReelStore } from '@/stores/welcome-reel-store';
import WelcomeMobileMenu from './welcome-mobile-menu';
import { FRAME_COUNT, WELCOME_SECTIONS, frameLabel } from './welcome-sections';

type Props = {
    canRegister: boolean;
};

const GHOST_CLASS = 'text-white/80 hover:bg-white/10 hover:text-white';
const BUTTON_CLASS =
    'h-11 rounded-full bg-white px-6 font-semibold text-pine-950 shadow-none hover:bg-pine-50';

/**
 * The welcome header, styled as the leader of the film reel it sits on: a
 * pine bar above the tape, with each section's frame number, the current
 * frame lit in butter and a progress line that follows the reel. Below `lg`
 * the section links move into WelcomeMobileMenu.
 */
export default function WelcomeHeader({ canRegister }: Props) {
    const { auth, name } = usePage().props;
    const activeFrame = useWelcomeReelStore((state) => state.activeFrame);

    return (
        <header className="sticky top-0 z-50 -mx-4 animate-in border-b border-white/10 bg-pine-900/90 px-4 text-white backdrop-blur-md duration-700 fill-mode-both fade-in sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-14 fold:-mb-22">
            <div className="flex h-18 items-center justify-between gap-4 lg:h-22 lg:gap-6">
                <div className="flex min-w-0 items-center gap-6">
                    <Link
                        href={home()}
                        className="group flex items-center font-semibold"
                    >
                        <BrandLogo
                            variant="compact"
                            tone="white"
                            alt={name}
                            className="h-9 transition-transform duration-300 group-hover:-translate-y-0.5"
                        />
                    </Link>
                    {activeFrame >= 0 && (
                        <span
                            aria-hidden
                            className="hidden items-baseline gap-1.5 border-l border-white/15 pl-6 font-display text-lg leading-none font-bold whitespace-nowrap text-white/45 2xl:flex"
                        >
                            Frame
                            <span className="text-2xl text-butter-200 tabular-nums">
                                {frameLabel(activeFrame)}
                            </span>
                            / {frameLabel(FRAME_COUNT - 1)}
                        </span>
                    )}
                </div>

                <nav
                    aria-label="Sections"
                    className="hidden items-center gap-0.5 text-sm lg:flex xl:gap-1.5"
                >
                    {WELCOME_SECTIONS.map((section, index) => {
                        const frame = index + 1;
                        const isActive = frame === activeFrame;

                        return (
                            <a
                                key={section.id}
                                href={`#${section.id}`}
                                aria-current={isActive ? 'true' : undefined}
                                className={cn(
                                    'group flex items-baseline gap-2 rounded-full px-3 py-2 whitespace-nowrap transition-colors xl:px-4',
                                    isActive
                                        ? 'bg-white text-pine-950'
                                        : 'text-white/65 hover:text-white',
                                )}
                            >
                                <span
                                    className={cn(
                                        'font-display text-sm font-extrabold tabular-nums',
                                        isActive
                                            ? 'text-pine-700'
                                            : 'text-butter-200/50 group-hover:text-butter-200',
                                    )}
                                >
                                    {frameLabel(frame)}
                                </span>
                                {section.label}
                            </a>
                        );
                    })}
                </nav>

                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    {auth.user ? (
                        <Button asChild className={BUTTON_CLASS}>
                            <Link href={dashboard()}>Dashboard</Link>
                        </Button>
                    ) : (
                        <>
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className={GHOST_CLASS}
                            >
                                <Link href={login()}>Log in</Link>
                            </Button>
                            {canRegister && (
                                <Button
                                    asChild
                                    className={cn(
                                        BUTTON_CLASS,
                                        'hidden sm:inline-flex',
                                    )}
                                >
                                    <Link href={register()}>
                                        Create account
                                    </Link>
                                </Button>
                            )}
                        </>
                    )}
                    <WelcomeMobileMenu canRegister={canRegister} />
                </div>
            </div>

            <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10"
            >
                <div
                    className="h-full origin-left bg-butter-200"
                    style={{ transform: 'scaleX(var(--reel-progress, 0))' }}
                />
            </div>
        </header>
    );
}
