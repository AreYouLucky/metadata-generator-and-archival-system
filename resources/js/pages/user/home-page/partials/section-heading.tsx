import type { ReactNode } from 'react';

type Props = {
    title: string;
    /** Shown on the right, e.g. a "Browse all" link. */
    action?: ReactNode;
};

/**
 * A home section's heading: a display title on a white rule, and an optional
 * action.
 */
export default function SectionHeading({ title, action }: Props) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-5">
            <h2 className="font-display text-4xl leading-none font-extrabold uppercase sm:text-5xl">
                {title}
            </h2>
            {action}
        </div>
    );
}
