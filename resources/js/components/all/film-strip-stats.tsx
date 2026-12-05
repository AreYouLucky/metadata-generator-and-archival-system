import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import FilmSprockets from '@/components/all/film-sprockets';

export type FilmStripTile = {
    label: string;
    value: string;
    hint: string;
    icon: LucideIcon;
    /** Where the frame leads; without one it is a plain figure. */
    href?: NonNullable<InertiaLinkProps['href']>;
    /** Open as a full page load (e.g. the public catalogue's own layout). */
    external?: boolean;
};

const FRAME =
    'group grid content-between gap-6 rounded-xl bg-pine-800 bg-linear-to-br from-pine-700 to-pine-800 p-6 ring-1 ring-white/5';
const LINKED_FRAME = `${FRAME} transition hover:ring-butter-200/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none`;

/**
 * Headline numbers as frames on a strip of film, sprockets above and below,
 * kept dark green for emphasis on the staff overview pages. A frame with an
 * `href` opens the page behind it.
 */
export default function FilmStripStats({
    tiles,
    label,
}: {
    tiles: FilmStripTile[];
    label: string;
}) {
    return (
        <section
            aria-label={label}
            className="overflow-hidden rounded-3xl bg-pine-950 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.7)]"
        >
            <div aria-hidden className="flex h-9 items-center">
                <FilmSprockets className="text-butter-200/60" />
            </div>
            <div className="grid gap-3 px-3 sm:grid-cols-2 xl:grid-cols-4">
                {tiles.map((tile) => {
                    const body = (
                        <>
                            <p className="flex items-center justify-between gap-3 text-sm font-medium text-pine-100">
                                {tile.label}
                                <tile.icon
                                    className="size-5 shrink-0 text-butter-200"
                                    aria-hidden
                                />
                            </p>
                            <div className="grid gap-2">
                                <p
                                    className={`font-display leading-[0.85] font-black break-words text-white tabular-nums ${tile.value.length > 8 ? 'text-5xl' : 'text-6xl'}`}
                                >
                                    {tile.value}
                                </p>
                                <p className="text-xs text-pine-200/80">
                                    {tile.hint}
                                </p>
                            </div>
                        </>
                    );

                    if (!tile.href) {
                        return (
                            <div key={tile.label} className={FRAME}>
                                {body}
                            </div>
                        );
                    }

                    return tile.external ? (
                        <a
                            key={tile.label}
                            href={
                                typeof tile.href === 'string'
                                    ? tile.href
                                    : tile.href.url
                            }
                            className={LINKED_FRAME}
                        >
                            {body}
                        </a>
                    ) : (
                        <Link
                            key={tile.label}
                            href={tile.href}
                            className={LINKED_FRAME}
                        >
                            {body}
                        </Link>
                    );
                })}
            </div>
            <div aria-hidden className="flex h-9 items-center">
                <FilmSprockets className="text-butter-200/60" />
            </div>
        </section>
    );
}
