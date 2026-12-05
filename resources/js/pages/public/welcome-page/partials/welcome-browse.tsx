import {
    Building2,
    CalendarRange,
    Clapperboard,
    Layers,
    MapPinned,
    Tags,
} from 'lucide-react';
import FoldHeading from './fold-heading';
import Reveal from './reveal';
import SearchPreview from './search-preview';
import WelcomeFold from './welcome-fold';

const CATEGORIES = [
    {
        icon: Clapperboard,
        title: 'Event',
        example: 'Meetings, speeches, programs and celebrations',
    },
    {
        icon: Layers,
        title: 'Series',
        example: 'Every day or session of a longer celebration',
    },
    {
        icon: CalendarRange,
        title: 'Date',
        example: 'By year and month recorded',
    },
    {
        icon: MapPinned,
        title: 'Place',
        example: 'Region, province, city and barangay',
    },
    {
        icon: Tags,
        title: 'Genre and type',
        example: 'Highlights, interviews, documentaries, raw footage',
    },
    {
        icon: Building2,
        title: 'Agency',
        example: 'The team or studio that recorded it',
    },
];

/**
 * How people find a recording, on a white frame: the search bar and the
 * ways to browse, laid out as a ruled index rather than cards.
 */
export default function WelcomeBrowse() {
    return (
        <WelcomeFold id="browse" className="bg-white text-pine-950">
            <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20 xl:gap-28">
                <div className="space-y-10">
                    <FoldHeading
                        title="Find any moment, the way you remember it"
                        emphasis="the way you remember it"
                        emphasisClassName="bg-[linear-gradient(transparent_58%,var(--color-butter-300)_58%)] box-decoration-clone"
                        description="Search by title, description or keyword, or browse by event, date and place. Every video plays with captions, chapters, a synced transcript and key frames."
                    />
                    <Reveal delay={150}>
                        <SearchPreview />
                    </Reveal>
                </div>

                <ul className="grid grid-cols-1 border-t-[3px] border-pine-950 sm:grid-cols-2">
                    {CATEGORIES.map((category, index) => (
                        <li
                            key={category.title}
                            className="border-b border-pine-950/15 sm:odd:border-r sm:odd:pr-6 sm:even:pl-6"
                        >
                            <Reveal
                                delay={index * 90}
                                className="flex items-start gap-4 py-6 fold-short:py-4"
                            >
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-butter-200 text-pine-900">
                                    <category.icon className="size-5" />
                                </span>
                                <div>
                                    <h3 className="font-display text-2xl leading-none font-extrabold uppercase">
                                        {category.title}
                                    </h3>
                                    <p className="mt-1.5 text-sm text-pine-800/75">
                                        {category.example}
                                    </p>
                                </div>
                            </Reveal>
                        </li>
                    ))}
                </ul>
            </div>
        </WelcomeFold>
    );
}
