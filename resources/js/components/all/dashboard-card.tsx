import { Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    /** Short context beside the title, e.g. "2 queued · 1 running". */
    meta?: ReactNode;
    action?: { label: string; href: InertiaLinkProps['href'] };
    className?: string;
    children: ReactNode;
};

/**
 * One dashboard or overview section: a white card with a display title, optional
 * context, and an optional link to the full page.
 */
export default function DashboardCard({
    title,
    meta,
    action,
    className,
    children,
}: Props) {
    return (
        <section
            className={cn(
                'theme-butter grid content-start gap-5 rounded-2xl border border-pine-950/10 bg-white p-6 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]',
                className,
            )}
        >
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <h2 className="font-display text-2xl leading-none font-extrabold uppercase">
                    {title}
                </h2>
                <div className="flex items-center gap-4">
                    {meta && (
                        <span className="text-xs text-pine-600 tabular-nums">
                            {meta}
                        </span>
                    )}
                    {action && (
                        <Link
                            href={action.href}
                            className="group inline-flex items-center gap-1 text-sm font-medium text-pine-700 underline-offset-4 hover:text-pine-950 hover:underline"
                        >
                            {action.label}
                            <ArrowRight
                                className="size-3.5 transition-transform group-hover:translate-x-0.5"
                                aria-hidden
                            />
                        </Link>
                    )}
                </div>
            </div>
            {children}
        </section>
    );
}
