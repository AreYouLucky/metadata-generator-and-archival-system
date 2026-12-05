import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    description: string;
    icon: LucideIcon;
    /** Status light or controls shown top right. */
    aside?: ReactNode;
    className?: string;
    children: ReactNode;
};

/**
 * One system check on a white card: a butter icon tile, display title and
 * a line on what is being checked, then the details.
 */
export default function StatusCard({
    title,
    description,
    icon: Icon,
    aside,
    className,
    children,
}: Props) {
    return (
        <section
            className={cn(
                'theme-butter grid content-start gap-6 rounded-2xl border border-pine-950/10 bg-white p-6 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]',
                className,
            )}
        >
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-butter-200 text-pine-900">
                        <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="grid gap-1.5">
                        <h2 className="font-display text-2xl leading-none font-extrabold uppercase">
                            {title}
                        </h2>
                        <p className="text-sm text-pine-600">{description}</p>
                    </div>
                </div>
                {aside && (
                    <div className="flex items-center gap-2">{aside}</div>
                )}
            </header>
            {children}
        </section>
    );
}
