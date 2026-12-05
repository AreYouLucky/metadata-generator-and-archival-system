import { Link } from '@inertiajs/react';
import { browse } from '@/routes/catalogue';
import type { CatalogueFacets } from '@/types/catalogue';

/**
 * Genres with their record counts, each a shortcut into a filtered Browse.
 */
export default function GenreChips({
    genres,
}: {
    genres: CatalogueFacets['genres'];
}) {
    return (
        <ul className="flex flex-wrap gap-2.5" aria-label="Genres">
            {genres.map((genre) => (
                <li key={genre.slug}>
                    <Link
                        href={browse({ query: { genre: genre.slug } })}
                        className="inline-flex items-center gap-2 rounded-full border border-white/15 py-1.5 pr-1.5 pl-4 text-sm text-pine-50 transition hover:border-white/35 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                        {genre.name}
                        <span className="rounded-full bg-butter-200/15 px-2 py-0.5 text-xs font-medium text-butter-200 tabular-nums">
                            {genre.count}
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
