import FilmSprockets from '@/components/all/film-sprockets';
import { formatNumber } from '@/lib/utilities';
import type { CatalogueCard, CatalogueFacets } from '@/types/catalogue';
import FeaturedRecord from './featured-record';
import GenreChips from './genre-chips';
import HeroSearch from './hero-search';

type Props = {
    featured: CatalogueCard | null;
    genres: CatalogueFacets['genres'];
    total: number;
};

/**
 * The catalogue's opening band, drawn as a strip of film: headline, record
 * count, a large search, the genre shortcuts and the newest video beside
 * them, tilted like a print on the table.
 */
export default function CatalogueHero({ featured, genres, total }: Props) {
    return (
        <section className="relative -mx-5 overflow-hidden bg-pine-950 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.7)] sm:mx-0 sm:rounded-3xl">
            <div aria-hidden className="flex h-10 items-center">
                <FilmSprockets className="text-butter-200/70" />
            </div>

            <div className="grid items-center gap-14 bg-pine-900 bg-radial-[at_15%_20%] from-pine-700 via-pine-800 to-pine-900 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] lg:gap-16 lg:px-16 lg:py-20 2xl:grid-cols-[minmax(0,1fr)_minmax(0,44rem)] 2xl:gap-24">
                <div className="grid content-center gap-8">
                    <div className="grid gap-5">
                        <h1 className="font-display text-6xl leading-[0.85] font-black text-balance uppercase sm:text-7xl xl:text-8xl">
                            The video{' '}
                            <span className="text-butter-gradient">
                                archive.
                            </span>
                        </h1>
                        <p className="max-w-xl text-base leading-relaxed text-pretty text-pine-100/80 sm:text-lg">
                            {total === 0
                                ? 'Published videos will appear here.'
                                : `${formatNumber(total)} published ${total === 1 ? 'video' : 'videos'}, each transcribed, described and filed by event, series, date and place.`}
                        </p>
                    </div>

                    <HeroSearch />

                    {genres.length > 0 && <GenreChips genres={genres} />}
                </div>

                {featured && <FeaturedRecord record={featured} />}
            </div>

            <div aria-hidden className="flex h-10 items-center">
                <FilmSprockets className="text-butter-200/70" />
            </div>
        </section>
    );
}
