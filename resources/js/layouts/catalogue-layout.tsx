import type { ReactNode } from 'react';
import AskMe from '@/components/all/ask-me';
import FilmGrain from '@/components/all/film-grain';
import CatalogueFooter from '@/layouts/catalogue/partials/catalogue-footer';
import CatalogueHeader from '@/layouts/catalogue/partials/catalogue-header';

/**
 * The catalogue (pages/user/*), for every signed-in account: the pine
 * screening-room look of the landing page, with its own header instead of
 * the staff sidebar.
 */
export default function CatalogueLayout({ children }: { children: ReactNode }) {
    return (
        <div
            data-page-theme="pine"
            className="theme-pine flex min-h-svh flex-col bg-pine-900 bg-radial-[at_80%_0%] from-pine-800 via-pine-900 to-pine-900 text-white"
        >
            <FilmGrain />
            <CatalogueHeader />
            <main className="w-full flex-1 px-5 py-10 sm:px-10 lg:px-14 lg:py-14 2xl:px-20">
                {children}
            </main>
            <CatalogueFooter />
            <AskMe />
        </div>
    );
}
