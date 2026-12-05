import { useId } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    className?: string;
};

/**
 * A row of film perforations, drawn with an SVG pattern so it repeats along
 * any width. Colour comes from `currentColor`.
 */
export default function FilmSprockets({ className }: Props) {
    const patternId = `sprockets-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

    return (
        <svg aria-hidden className={cn('block h-4 w-full', className)}>
            <defs>
                <pattern
                    id={patternId}
                    width="40"
                    height="16"
                    patternUnits="userSpaceOnUse"
                >
                    <rect
                        x="13"
                        y="3.5"
                        width="14"
                        height="9"
                        rx="2.5"
                        fill="currentColor"
                    />
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
    );
}
