import { cn } from '@/lib/utils';

const SUBJECTS = [
    'Quarterly town hall meeting',
    'Birthday wishes for Lola Remy',
    'Commencement speech, Class of 2026',
    'Annual awards night program',
    'Santos–Reyes wedding',
    'Board meeting budget review',
    'Product launch keynote',
    'Family reunion in Bohol',
    'Founders’ day program',
    'Leadership forum panel',
    'Town fiesta in Iloilo City',
    'Retirement speech for Ms. Cruz',
];

type Props = {
    className?: string;
};

/**
 * A slightly tilted butter band of recently archived subjects running past
 * like a title strip. The list is rendered twice so the loop has no gap; it
 * pauses on hover.
 */
export default function WelcomeMarquee({ className }: Props) {
    return (
        <div
            aria-hidden
            className={cn(
                'scale-x-105 -rotate-[1.5deg] overflow-hidden bg-butter-200 py-3 text-pine-950',
                className,
            )}
        >
            <div className="flex w-max animate-marquee items-center gap-6 hover:paused">
                {[...SUBJECTS, ...SUBJECTS].map((subject, index) => (
                    <span
                        key={`${subject}-${index}`}
                        className="flex items-center gap-6 font-display text-2xl leading-none font-extrabold whitespace-nowrap uppercase"
                    >
                        {subject}
                        <span className="size-2.5 rotate-45 bg-pine-800" />
                    </span>
                ))}
            </div>
        </div>
    );
}
