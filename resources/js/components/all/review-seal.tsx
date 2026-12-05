import { BadgeCheck } from 'lucide-react';
import { useId } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    className?: string;
};

const SEAL_TEXT = 'Reviewed by a person before it is shared ✦ ';

/**
 * A round butter sticker whose rim text slowly turns: the archive's promise
 * that every record is checked by a person. Decorative; it stops turning
 * under reduced motion. Size it with `className` (e.g. `size-32`).
 */
export default function ReviewSeal({ className }: Props) {
    const pathId = `seal-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

    return (
        <div
            aria-hidden
            className={cn(
                'relative grid size-32 place-items-center rounded-full bg-butter-200 text-pine-950 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.55)]',
                className,
            )}
        >
            <svg
                viewBox="0 0 200 200"
                className="absolute inset-0 size-full animate-spin-slow"
            >
                <defs>
                    <path
                        id={pathId}
                        d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"
                    />
                </defs>
                <text
                    className="fill-current font-display text-[19px] font-extrabold tracking-[0.12em] uppercase"
                    textLength={470}
                >
                    <textPath href={`#${pathId}`}>{SEAL_TEXT}</textPath>
                </text>
            </svg>
            <span className="grid size-[42%] place-items-center rounded-full bg-pine-900 text-butter-200">
                <BadgeCheck className="size-1/2" strokeWidth={2.25} />
            </span>
        </div>
    );
}
