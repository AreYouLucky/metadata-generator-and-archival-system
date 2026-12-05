import type { ReactNode } from 'react';
import ReviewSeal from '@/components/all/review-seal';

type Props = {
    title?: string;
    description?: string;
    children: ReactNode;
};

/** The punched half-circles either side of the tear line, in the page colour. */
const NOTCH_CLASS =
    'absolute top-0 size-7 -translate-y-1/2 rounded-full bg-pine-900';

/**
 * The account form printed on a butter admission ticket: a stub with the
 * page title, a perforated tear line with punched notches, then the form.
 *
 * `.theme-butter` re-points the shadcn tokens at the ticket's colours, so
 * inputs, buttons and the passkey divider (painted with the background
 * token) blend into the paper.
 */
export default function AuthTicket({ title, description, children }: Props) {
    return (
        <div className="theme-butter relative w-full max-w-[34rem] animate-in duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
            <ReviewSeal className="absolute -top-10 -right-3 z-10 hidden size-24 rotate-12 sm:grid lg:-right-10 lg:size-28" />

            {/* Clipping the notches at the edge leaves them as half-circles. */}
            <div className="overflow-hidden rounded-3xl shadow-[0_40px_80px_-30px_rgb(0_0_0/0.65)]">
                <div className="bg-butter-200 px-7 pt-10 pb-10 sm:px-12 sm:pt-12 sm:pb-12">
                    <h1 className="font-display text-5xl leading-[0.9] font-black tracking-tight text-balance text-pine-950 uppercase sm:pr-16 sm:text-6xl">
                        {title}
                    </h1>
                    <p className="mt-4 text-sm text-pretty text-pine-800 sm:text-base">
                        {description}
                    </p>
                </div>

                <div className="relative bg-butter-50 px-7 pt-10 pb-10 sm:px-12 sm:pt-12 sm:pb-12">
                    <div
                        aria-hidden
                        className="absolute inset-x-8 top-0 border-t-2 border-dashed border-pine-900/25"
                    />
                    <span aria-hidden className={`${NOTCH_CLASS} -left-3.5`} />
                    <span aria-hidden className={`${NOTCH_CLASS} -right-3.5`} />
                    {children}
                </div>
            </div>
        </div>
    );
}
