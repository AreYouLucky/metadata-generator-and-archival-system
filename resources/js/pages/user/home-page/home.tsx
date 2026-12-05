import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import ProjectCard from '@/components/user/project-card';
import RecordGrid from '@/components/user/record-grid';
import { browse } from '@/routes/catalogue';
import type {
    CatalogueCard,
    CatalogueFacets,
    CatalogueProject,
} from '@/types/catalogue';
import CatalogueHero from './partials/catalogue-hero';
import SectionHeading from './partials/section-heading';

type Props = {
    latest: CatalogueCard[];
    projects: CatalogueProject[];
    genres: CatalogueFacets['genres'];
    total: number;
};

/**
 * The catalogue home: a hero with search, genres and the newest video, then
 * the latest published videos and current and recent events.
 */
export default function Home({ latest, projects, genres, total }: Props) {
    const [featured = null, ...rest] = latest;

    return (
        <>
            <Head title="Catalogue" />
            <div className="grid gap-20 lg:gap-24">
                <CatalogueHero
                    featured={featured}
                    genres={genres}
                    total={total}
                />

                <section className="grid gap-10">
                    <SectionHeading
                        title="Latest videos"
                        action={
                            <Link
                                href={browse()}
                                className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                Browse all
                                <ArrowRight
                                    className="size-4 transition-transform group-hover:translate-x-0.5"
                                    aria-hidden
                                />
                            </Link>
                        }
                    />
                    <RecordGrid
                        records={rest}
                        empty={
                            featured
                                ? 'More videos will appear here as they are published.'
                                : 'Nothing has been published yet.'
                        }
                    />
                </section>

                {projects.length > 0 && (
                    <section className="grid gap-10">
                        <SectionHeading title="Events and programmes" />
                        <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                            {projects.map((project) => (
                                <li key={project.id}>
                                    <ProjectCard project={project} />
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </>
    );
}
