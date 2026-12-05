import { Link } from '@inertiajs/react';
import { Film, Play } from 'lucide-react';
import { formatDate, formatTimestamp } from '@/lib/utilities';
import { watch } from '@/routes/catalogue';
import type { CatalogueCard } from '@/types/catalogue';

/**
 * The newest published video, shown large in the hero as a tilted print in
 * a butter frame, with a play cue. It straightens on hover.
 */
export default function FeaturedRecord({ record }: { record: CatalogueCard }) {
    const meta = [
        record.date ? formatDate(record.date) : null,
        record.project,
        record.genre,
    ].filter(Boolean);

    return (
        <Link
            href={watch(record.id)}
            className="group relative block rotate-2 rounded-[1.25rem] bg-butter-200 p-2 shadow-[0_30px_60px_-24px_rgb(0_0_0/0.75)] transition duration-500 hover:rotate-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-pine-900 focus-visible:outline-none motion-reduce:transition-none sm:p-2.5"
        >
            <div className="relative aspect-video overflow-hidden rounded-xl bg-pine-950">
                {record.thumbnail ? (
                    <img
                        src={record.thumbnail}
                        alt=""
                        className="size-full object-cover transition duration-700 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center bg-linear-to-br from-pine-700 to-pine-950">
                        <Film
                            className="size-12 text-butter-200/70"
                            aria-hidden
                        />
                    </div>
                )}

                <div className="absolute inset-0 bg-linear-to-t from-pine-950/95 via-pine-950/25 to-transparent" />

                <span className="absolute top-4 left-4 rounded-full bg-butter-200 px-3 py-1 text-xs font-semibold text-pine-950">
                    Newest
                </span>

                <span
                    aria-hidden
                    className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-pine-950 shadow-xl transition group-hover:scale-110"
                >
                    <Play className="ml-1 size-6 fill-current" />
                </span>

                <div className="absolute inset-x-0 bottom-0 grid gap-1.5 p-5 text-white sm:p-6">
                    <h2 className="line-clamp-2 text-lg font-semibold text-balance sm:text-2xl">
                        {record.title}
                    </h2>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-pine-100/80 sm:text-sm">
                        {meta.join(' · ')}
                        {record.duration !== null && (
                            <span className="rounded-md bg-pine-950/80 px-1.5 py-0.5 font-medium text-white tabular-nums">
                                {formatTimestamp(record.duration)}
                            </span>
                        )}
                    </p>
                </div>
            </div>
        </Link>
    );
}
