import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { home as catalogue } from '@/routes/catalogue';
import RecordPreview from './record-preview';
import WelcomeFold from './welcome-fold';
import WelcomeMarquee from './welcome-marquee';

const HIGHLIGHTS = [
    { value: 'EN + FIL', label: 'Transcripts with speakers' },
    { value: 'Every frame', label: 'Scenes, text and objects' },
    { value: 'SHA-256', label: 'Fixity, checked on schedule' },
    { value: '100%', label: 'Approved by a person' },
];

/**
 * The first frame: a towering butter headline on pine, the sample record
 * tilted beside it.
 */
export default function WelcomeHero() {
    return (
        <WelcomeFold className="bg-pine-800 bg-radial-[at_85%_15%] from-pine-700 via-pine-800 to-pine-900 text-white">
            <div
                aria-hidden
                className="pointer-events-none absolute -top-40 -right-40 size-[38rem] rounded-full border-[5rem] border-butter-200/[0.04]"
            />

            <div className="relative grid w-full flex-1 grid-cols-1 items-center gap-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16 xl:gap-20">
                <div className="max-w-[54rem] space-y-8 fold-short:space-y-6">
                    <h1 className="animate-in font-display text-[3.2rem] leading-[0.88] font-black tracking-tight text-balance text-white uppercase duration-700 fill-mode-both fade-in slide-in-from-bottom-6 sm:text-7xl lg:text-[clamp(3.25rem,5.4vw,6.75rem)] fold-short:text-[clamp(3rem,4.6vw,5rem)]">
                        Every moment is meant to be{' '}
                        <span className="text-butter-gradient">
                            remembered.
                        </span>
                    </h1>

                    <p className="max-w-2xl animate-in text-[0.95rem] leading-relaxed text-pretty text-white/70 delay-200 duration-700 fill-mode-both fade-in slide-in-from-bottom-4">
                        Meetings and speeches, programs and celebrations, the
                        moments your team and your family never want to lose.
                        Each video is transcribed, read frame by frame and
                        described, then checked by a person before it is shared.
                    </p>

                    <div className="flex animate-in flex-wrap items-center gap-4 delay-300 duration-700 fill-mode-both fade-in slide-in-from-bottom-4">
                        <Button
                            asChild
                            size="lg"
                            className="group h-12 w-full rounded-full bg-white px-6 text-sm font-semibold text-pine-950 shadow-[0_12px_30px_-14px_rgb(0_0_0/0.6)] hover:bg-pine-50 sm:w-auto"
                        >
                            <Link href={catalogue()}>
                                Explore the catalogue
                                <ArrowRight className="transition-transform group-hover:translate-x-1" />
                            </Link>
                        </Button>
                        <a
                            href="#how-it-works"
                            className="rounded-full px-5 py-3 text-sm font-medium text-white/80 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                        >
                            See how it works
                        </a>
                    </div>

                    <dl className="grid max-w-3xl animate-in grid-cols-2 gap-y-6 border-t border-white/15 pt-7 delay-500 duration-700 fill-mode-both fade-in sm:grid-cols-4 sm:divide-x sm:divide-white/15 fold-short:pt-4">
                        {HIGHLIGHTS.map((highlight) => (
                            <div
                                key={highlight.label}
                                className="pr-4 sm:px-4 sm:first:pl-0"
                            >
                                <dt className="sr-only">{highlight.label}</dt>
                                <dd className="font-display text-xl leading-none font-extrabold whitespace-nowrap text-butter-200">
                                    {highlight.value}
                                </dd>
                                <dd className="mt-1.5 text-[11px] leading-snug text-white/55">
                                    {highlight.label}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <div className="relative order-first animate-in delay-100 duration-1000 fill-mode-both fade-in slide-in-from-bottom-4 lg:order-none lg:pl-8 lg:delay-300">
                    <RecordPreview />
                </div>
            </div>

            <WelcomeMarquee className="relative -mx-6 mt-20 sm:-mx-12 lg:-mx-16 fold:hidden" />
        </WelcomeFold>
    );
}
