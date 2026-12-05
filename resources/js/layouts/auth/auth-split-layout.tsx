import FilmGrain from '@/components/all/film-grain';
import type { AuthLayoutProps } from '@/types';
import AuthHeader from './partials/auth-header';
import AuthShowcase from './partials/auth-showcase';
import AuthTicket from './partials/auth-ticket';

/**
 * Login, registration and the other account pages, in the welcome page's
 * pine style: the looping clip on a strip of film (a short band above the
 * form on small screens) and the form printed on a butter admission ticket.
 */
export default function AuthSplitLayout({
    children,
    title,
    description,
    clip,
}: AuthLayoutProps) {
    return (
        <div
            data-page-theme="pine"
            className="theme-pine flex min-h-svh flex-col bg-pine-900"
        >
            <FilmGrain />
            <AuthHeader />

            <div className="grid flex-1 grid-cols-1 grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-1">
                <AuthShowcase clip={clip} />

                <main className="flex flex-col px-5 pt-4 pb-16 sm:px-8 lg:py-20 lg:pr-14 lg:pl-10">
                    <div className="flex flex-1 items-start justify-center lg:items-center">
                        <AuthTicket title={title} description={description}>
                            {children}
                        </AuthTicket>
                    </div>
                </main>
            </div>
        </div>
    );
}
