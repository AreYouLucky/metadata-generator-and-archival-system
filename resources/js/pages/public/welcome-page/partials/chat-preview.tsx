import { Play, Scissors, SendHorizontal } from 'lucide-react';
import AskMeMascot from '@/components/all/ask-me-mascot';
import Reveal from './reveal';

const CITATIONS = ['18:05', '22:40'];

/**
 * Illustration of the "Ask me" assistant answering from a record, with the
 * clip and YouTube upload that follow, in a pine window tilted on the butter
 * frame. Purely decorative sample content.
 */
export default function ChatPreview() {
    return (
        <div aria-hidden className="relative mx-auto w-full max-w-lg rotate-2">
            {/* Outside the clipped window, so the mascot can lean over its edge. */}
            <AskMeMascot
                waving
                className="absolute -top-20 -left-10 z-10 size-36 -rotate-6 drop-shadow-[0_14px_20px_rgb(0_0_0/0.35)] sm:-top-24 sm:-left-14 sm:size-44"
            />
            <div className="relative overflow-hidden rounded-2xl bg-pine-900 text-white shadow-[0_40px_70px_-30px_rgb(7_28_20/0.8)]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                    <span className="pl-20 font-display text-xl font-extrabold sm:pl-24">
                        Ask me
                    </span>
                    <span className="truncate pl-3 text-[11px] text-white/55">
                        Lola Remy’s 80th Birthday
                    </span>
                </div>

                <div className="space-y-3 p-4 text-sm">
                    <Reveal delay={150} className="flex justify-end">
                        <p className="max-w-[80%] rounded-2xl rounded-br-md bg-butter-200 px-3.5 py-2 text-pine-950">
                            When do the grandchildren give their wishes?
                        </p>
                    </Reveal>

                    <Reveal delay={450} className="flex">
                        <div className="max-w-[88%] space-y-2 rounded-2xl rounded-bl-md bg-pine-800 px-3.5 py-2.5">
                            <p className="leading-relaxed text-white/90">
                                Right after the opening prayer. Their wishes
                                start at 18:05, and Mia’s message to Lola comes
                                at 22:40.
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {CITATIONS.map((time) => (
                                    <span
                                        key={time}
                                        className="inline-flex items-center gap-1 rounded-md bg-butter-200/15 px-1.5 py-0.5 text-[11px] font-semibold text-butter-200 tabular-nums"
                                    >
                                        <Play className="size-2.5 fill-current" />
                                        {time}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </Reveal>

                    <div className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-white/50">
                        <span className="flex-1 truncate text-xs">
                            Ask about this recording…
                        </span>
                        <SendHorizontal className="size-4 text-butter-200" />
                    </div>
                </div>

                <Reveal
                    delay={750}
                    className="flex items-center gap-3 bg-pine-950 px-4 py-3 text-xs"
                >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-butter-200 text-pine-950">
                        <Scissors className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">
                            Clip 18:05 – 22:55, publishing to YouTube
                        </p>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full animate-progress rounded-full bg-butter-200" />
                        </div>
                    </div>
                </Reveal>
            </div>
        </div>
    );
}
