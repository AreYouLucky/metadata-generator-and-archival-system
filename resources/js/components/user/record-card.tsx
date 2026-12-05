import { Link } from '@inertiajs/react';
import { Film, Play } from 'lucide-react';
import { formatDate, formatTimestamp } from '@/lib/utilities';
import { watch } from '@/routes/catalogue';
import type { CatalogueCard } from '@/types/catalogue';

/**
 * A public record in a catalogue grid: cover (the project's), title, date,
 * event and labels. Links to the watch page; on hover the frame lifts and a
 * play cue appears.
 */
export default function RecordCard({ record }: { record: CatalogueCard }) {
    const labels = [record.genre, record.video_type, record.agency].filter(
        Boolean,
    );

    return (
        <Link
            href={watch(record.id)}
            className="group grid content-start gap-4 rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
        >
            <div className="relative aspect-video overflow-hidden rounded-xl bg-pine-950 ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_24px_40px_-20px_rgb(0_0_0/0.8)] group-hover:ring-butter-200/60 motion-reduce:transition-none">
                {record.thumbnail ? (
                    <img
                        src={record.thumbnail}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center bg-linear-to-br from-pine-700 to-pine-950">
                        <Film
                            className="size-8 text-butter-200/60"
                            aria-hidden
                        />
                    </div>
                )}
                <span
                    aria-hidden
                    className="absolute inset-0 flex items-center justify-center bg-pine-950/35 opacity-0 transition group-hover:opacity-100"
                >
                    <span className="flex size-12 items-center justify-center rounded-full bg-white text-pine-950 shadow-lg">
                        <Play className="ml-0.5 size-5 fill-current" />
                    </span>
                </span>
                {record.duration !== null && (
                    <span className="absolute right-2.5 bottom-2.5 rounded-md bg-pine-950/85 px-1.5 py-0.5 text-xs font-medium text-white tabular-nums">
                        {formatTimestamp(record.duration)}
                    </span>
                )}
            </div>
            <div className="grid gap-1.5">
                <h3 className="line-clamp-2 leading-snug font-semibold text-white decoration-butter-200/70 underline-offset-4 group-hover:underline">
                    {record.title}
                </h3>
                <p className="line-clamp-1 text-xs text-pine-200/80">
                    {[
                        record.date ? formatDate(record.date) : null,
                        record.project,
                        record.series,
                    ]
                        .filter(Boolean)
                        .join(' · ')}
                </p>
                {labels.length > 0 && (
                    <p className="line-clamp-1 text-xs text-butter-200/75">
                        {labels.join(' · ')}
                    </p>
                )}
            </div>
        </Link>
    );
}
