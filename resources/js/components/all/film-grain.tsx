import { cn } from '@/lib/utils';

type Props = {
    className?: string;
};

/**
 * A fixed layer of fine film grain over the whole screen, for the pine
 * pages. Decorative and click-through; it never scrolls, so it stays cheap.
 */
export default function FilmGrain({ className }: Props) {
    return (
        <div
            aria-hidden
            className={cn(
                'pointer-events-none fixed inset-0 z-[70] bg-film-grain opacity-[0.07]',
                className,
            )}
        />
    );
}
