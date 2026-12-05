import type { ReactNode } from 'react';

type Props = {
    title: string;
    /** Short context beside the title, e.g. the encoder being shown. */
    meta?: ReactNode;
    children: ReactNode;
};

/**
 * A white card holding one usage table: a display title above, the table
 * edge to edge (scrolling sideways on narrow screens).
 */
export default function UsageTableCard({ title, meta, children }: Props) {
    return (
        <section className="theme-butter overflow-hidden rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-6 pt-6 pb-5">
                <h2 className="font-display text-2xl leading-none font-extrabold uppercase">
                    {title}
                </h2>
                {meta && <span className="text-xs text-pine-600">{meta}</span>}
            </div>
            <div className="overflow-x-auto">{children}</div>
        </section>
    );
}
