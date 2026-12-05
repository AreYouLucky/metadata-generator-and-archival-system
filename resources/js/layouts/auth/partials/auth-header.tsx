import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import BrandLogo from '@/components/all/brand-logo';
import { Button } from '@/components/ui/button';
import { home } from '@/routes';

/**
 * The account pages' header, sized and styled like the welcome page header:
 * a pine bar with the white logo.
 */
export default function AuthHeader() {
    const { name } = usePage().props;

    return (
        <header className="animate-in border-b border-white/10 px-5 text-white duration-700 fill-mode-both fade-in sm:px-8 lg:px-14">
            <div className="flex h-18 items-center justify-between gap-4 lg:h-22 lg:gap-8">
                <Link href={home()} className="group flex items-center">
                    <BrandLogo
                        variant="compact"
                        tone="white"
                        alt={name}
                        className="h-9 transition-transform duration-300 group-hover:-translate-y-0.5"
                    />
                </Link>

                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <Button
                        asChild
                        variant="outline"
                        className="group h-11 gap-2.5 rounded-full border-white/20 bg-transparent py-1 pr-5 pl-1.5 text-white shadow-none hover:border-white/50 hover:bg-transparent hover:text-white"
                    >
                        <Link href={home()}>
                            <span className="flex size-8 items-center justify-center rounded-full bg-white/10 transition-colors duration-300 group-hover:bg-white group-hover:text-pine-950">
                                <ArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
                            </span>
                            <span className="sm:hidden">Home</span>
                            <span className="hidden sm:inline">
                                Back to home
                            </span>
                        </Link>
                    </Button>
                </div>
            </div>
        </header>
    );
}
