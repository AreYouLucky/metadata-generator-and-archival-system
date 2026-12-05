import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';

const QUERIES = [
    'Town hall meeting, March 2026',
    'Keynote speeches at the leadership forum',
    'Awards night program highlights',
    'Lola Remy’s 80th birthday',
];

/**
 * Decorative pine search bar that cycles through example queries.
 */
export default function SearchPreview() {
    const [queryIndex, setQueryIndex] = useState(0);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const timer = window.setInterval(
            () => setQueryIndex((index) => (index + 1) % QUERIES.length),
            3000,
        );

        return () => window.clearInterval(timer);
    }, []);

    return (
        <div
            aria-hidden
            className="flex h-16 items-center gap-3 rounded-full bg-pine-900 pr-2 pl-5 text-white shadow-[0_18px_40px_-18px_rgb(7_28_20/0.7)]"
        >
            <Search className="size-5 shrink-0 text-butter-200" />
            <span className="flex min-w-0 flex-1 items-center">
                <span
                    key={queryIndex}
                    className="animate-in truncate duration-500 fade-in slide-in-from-bottom-2"
                >
                    {QUERIES[queryIndex]}
                </span>
                <span className="ml-0.5 h-5 w-px shrink-0 animate-pulse bg-butter-200" />
            </span>
            <span className="hidden h-12 items-center rounded-full bg-white px-5 text-sm font-semibold text-pine-950 sm:flex">
                Search
            </span>
        </div>
    );
}
