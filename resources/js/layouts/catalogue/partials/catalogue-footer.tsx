import { Link } from '@inertiajs/react';
import BrandLogo from '@/components/all/brand-logo';
import FilmSprockets from '@/components/all/film-sprockets';
import { browse, home } from '@/routes/catalogue';

/**
 * The catalogue's footer: a strip of sprockets, the logo, the licence note
 * and the two ways in.
 */
export default function CatalogueFooter() {
    return (
        <footer className="mt-10 bg-pine-950 text-white">
            <FilmSprockets className="text-pine-800" />
            <div className="flex flex-col gap-8 px-5 py-12 sm:px-10 md:flex-row md:items-center md:justify-between lg:px-14 2xl:px-20">
                <div className="grid gap-4">
                    <Link href={home()} className="w-fit">
                        <BrandLogo
                            variant="horizontal"
                            tone="white"
                            className="h-10"
                        />
                    </Link>
                    <p className="max-w-md text-sm leading-relaxed text-pine-200/75">
                        Published records are shared under the licence shown on
                        each video.
                    </p>
                </div>
                <nav
                    aria-label="Catalogue"
                    className="flex gap-6 text-sm font-medium"
                >
                    <Link
                        href={home()}
                        className="text-pine-100 underline-offset-4 hover:text-white hover:underline"
                    >
                        Catalogue home
                    </Link>
                    <Link
                        href={browse()}
                        className="text-pine-100 underline-offset-4 hover:text-white hover:underline"
                    >
                        Browse everything
                    </Link>
                </nav>
            </div>
        </footer>
    );
}
