import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { browse } from '@/routes/catalogue';

/**
 * The hero's large search box, a white pill with a dark green button:
 * submits to /browse?q=, where the results can be filtered further.
 */
export default function HeroSearch() {
    const [query, setQuery] = useState('');

    const search = (event: FormEvent) => {
        event.preventDefault();
        router.get(browse.url(), query.trim() ? { q: query.trim() } : {});
    };

    return (
        <form
            onSubmit={search}
            role="search"
            className="flex h-16 w-full max-w-2xl items-center gap-3 rounded-full bg-white pr-2 pl-5 text-pine-950 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)] focus-within:ring-2 focus-within:ring-butter-300 focus-within:ring-offset-4 focus-within:ring-offset-pine-800"
        >
            <Search className="size-5 shrink-0 text-pine-600" aria-hidden />
            <input
                type="search"
                value={query}
                maxLength={100}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search titles, people, places, keywords…"
                aria-label="Search the archive"
                className="h-full min-w-0 flex-1 bg-transparent text-base placeholder:text-pine-700/55 focus:outline-none"
            />
            <button
                type="submit"
                className="h-12 shrink-0 rounded-full bg-pine-900 px-6 text-sm font-semibold text-white transition hover:bg-pine-700 focus-visible:ring-2 focus-visible:ring-pine-600 focus-visible:outline-none"
            >
                Search
            </button>
        </form>
    );
}
