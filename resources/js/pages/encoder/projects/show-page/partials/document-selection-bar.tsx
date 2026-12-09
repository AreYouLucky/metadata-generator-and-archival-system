import { PenLine, X } from 'lucide-react';
import { formatNumber } from '@/lib/utilities';
import type { VideoSelection } from '@/types/documents';

type Props = {
    selection: VideoSelection;
    processedCount: number;
    onClear: () => void;
    onWrite: () => void;
};

/**
 * Floats at the bottom of the project page once something is ticked: what
 * is chosen, "Clear", and "Write…" (which asks article or minutes).
 */
export default function DocumentSelectionBar({
    selection,
    processedCount,
    onClear,
    onWrite,
}: Props) {
    const series = selection.seriesIds.length;
    const videos = selection.recordIds.length;
    const summary = selection.wholeProject
        ? `Whole project · ${formatNumber(processedCount)} processed ${processedCount === 1 ? 'video' : 'videos'}`
        : [
              series > 0 && `${series} ${series === 1 ? 'series' : 'series'}`,
              videos > 0 && `${videos} ${videos === 1 ? 'video' : 'videos'}`,
          ]
              .filter(Boolean)
              .join(' + ');

    return (
        <div
            role="region"
            aria-label="Chosen videos"
            className="fixed inset-x-4 bottom-24 z-40 mx-auto flex max-w-xl animate-in items-center gap-3 rounded-full border border-pine-950/10 bg-white py-2 pr-2 pl-5 text-pine-950 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.6)] duration-300 fade-in slide-in-from-bottom-4 sm:bottom-6"
        >
            <p className="min-w-0 flex-1 truncate text-sm font-semibold">
                {summary} chosen
            </p>
            <button
                type="button"
                onClick={onClear}
                className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-pine-700 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
                <X className="size-4" aria-hidden />
                Clear
            </button>
            <button
                type="button"
                onClick={onWrite}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-pine-900 px-5 text-sm font-semibold text-white transition hover:bg-pine-800 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
                <PenLine className="size-4" aria-hidden />
                Write…
            </button>
        </div>
    );
}
