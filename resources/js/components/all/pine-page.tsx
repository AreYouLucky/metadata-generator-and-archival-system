import type { ReactNode } from 'react';
import FilmGrain from '@/components/all/film-grain';
import { cn } from '@/lib/utils';

type Props = {
    children: ReactNode;
    className?: string;
};

/**
 * A staff page in the pine look: dark green with a soft glow and film
 * grain. `data-page-theme` also darkens the page header and anything that
 * portals to the body (menus, dialogs, selects).
 */
export default function PinePage({ children, className }: Props) {
    return (
        <div
            data-page-theme="pine"
            className={cn(
                'theme-pine flex flex-1 flex-col gap-10 bg-pine-900 bg-radial-[at_90%_0%] from-pine-800 via-pine-900 to-pine-900 px-5 py-8 text-white sm:px-8 lg:px-10 lg:py-12 2xl:px-14',
                className,
            )}
        >
            <FilmGrain />
            {children}
        </div>
    );
}
