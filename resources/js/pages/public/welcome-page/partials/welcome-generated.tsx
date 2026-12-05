import { Check, Circle, FileText, Images, ListTree } from 'lucide-react';
import FoldHeading from './fold-heading';
import Reveal from './reveal';
import TranscriptPreview from './transcript-preview';
import WelcomeFold from './welcome-fold';

const CHAPTERS = [
    { time: '00:00', title: 'Guests arrive' },
    { time: '04:32', title: 'Opening prayer' },
    { time: '18:05', title: 'Wishes from the grandchildren' },
    { time: '41:50', title: 'Cake and candles' },
];

const TAGS = ['birthday', 'family', '80th', 'Cebu City', 'reunion'];

const PRESETS = ['YouTube', 'TikTok', 'Instagram', 'LinkedIn'];

const OBJECTS = ['cake', 'balloons', 'banner'];

const REVIEW = [
    { label: 'Title and summary', done: true },
    { label: 'Rights and consent', done: true },
    { label: 'Security classification', done: false },
];

const PANEL_CLASS =
    'h-full rounded-2xl border border-white/10 bg-pine-950/60 p-6';
const PANEL_TITLE_CLASS = 'flex items-center gap-2 text-sm font-medium';

/**
 * The metadata drafted for every video, shown as sample panels on a pine
 * frame. The transcript is printed on white paper, like the real thing.
 */
export default function WelcomeGenerated() {
    return (
        <WelcomeFold
            id="metadata"
            className="border border-white/10 bg-pine-900 bg-linear-to-b from-pine-800 to-pine-950 text-white fold:py-10"
        >
            <FoldHeading
                title="Hours of footage, described in minutes"
                emphasis="described in minutes"
                description="Transcripts, summaries, chapters, tags and frame notes are drafted for you. Nothing goes public until a person signs off."
                layout="split"
            />

            <div
                aria-hidden
                className="relative mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6 fold:mt-8 fold-short:mt-6 fold-short:gap-5"
            >
                <Reveal className="sm:col-span-2">
                    <TranscriptPreview />
                </Reveal>

                <Reveal delay={120}>
                    <div className="flex h-full flex-col rounded-2xl bg-butter-200 p-6 text-pine-950">
                        <span className={PANEL_TITLE_CLASS}>
                            <FileText className="size-4" />
                            Summary and tags
                        </span>
                        <p className="mt-3 text-sm leading-relaxed text-pine-900/80">
                            Four generations gather in Cebu City to celebrate
                            Lola Remy’s 80th birthday with heartfelt wishes, old
                            photographs and a candle-lit cake.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                            {TAGS.map((tag) => (
                                <span
                                    key={tag}
                                    className="rounded-full border border-pine-900/20 px-2 py-0.5 text-xs"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4 text-[11px] text-pine-900/70 fold-short:hidden">
                            Tuned for
                            {PRESETS.map((preset) => (
                                <span
                                    key={preset}
                                    className="rounded-full bg-pine-900 px-2 py-0.5 font-medium text-butter-100"
                                >
                                    {preset}
                                </span>
                            ))}
                        </div>
                    </div>
                </Reveal>

                <Reveal delay={200}>
                    <div className={PANEL_CLASS}>
                        <span className={PANEL_TITLE_CLASS}>
                            <Images className="size-4 text-butter-200" />
                            Key frames
                        </span>
                        <div className="mt-4 flex gap-3">
                            <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-pine-700">
                                <div className="absolute top-2 left-3 size-8 rounded-full bg-butter-200" />
                                <div className="absolute right-0 bottom-0 h-1/2 w-3/5 rounded-tl-lg bg-pine-400" />
                                <span className="absolute bottom-1 left-1 rounded bg-black/50 px-1 text-[10px] text-white tabular-nums">
                                    41:52
                                </span>
                            </div>
                            <div className="min-w-0 space-y-1.5 text-xs">
                                <p className="truncate text-[11px] font-semibold text-white/85">
                                    “HAPPY 80TH BIRTHDAY LOLA”
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {OBJECTS.map((object) => (
                                        <span
                                            key={object}
                                            className="rounded-md bg-butter-200/15 px-1.5 py-0.5 text-[11px] text-butter-200"
                                        >
                                            {object}
                                        </span>
                                    ))}
                                </div>
                                <p className="text-[11px] text-white/55">
                                    6 faces, no recognition
                                </p>
                            </div>
                        </div>
                    </div>
                </Reveal>

                <Reveal delay={280}>
                    <div className={PANEL_CLASS}>
                        <span className={PANEL_TITLE_CLASS}>
                            <ListTree className="size-4 text-butter-200" />
                            Chapters
                        </span>
                        <ol className="mt-4 space-y-2 border-l border-white/15 pl-4 text-sm">
                            {CHAPTERS.map((chapter) => (
                                <li
                                    key={chapter.time}
                                    className="relative flex gap-3"
                                >
                                    <span className="absolute top-1.5 left-[-1.31rem] size-2 rounded-full bg-butter-200 ring-4 ring-pine-950" />
                                    <span className="text-xs leading-5 font-semibold text-butter-200 tabular-nums">
                                        {chapter.time}
                                    </span>
                                    <span className="truncate text-white/85">
                                        {chapter.title}
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>
                </Reveal>

                <Reveal delay={360}>
                    <div className={PANEL_CLASS}>
                        <span className={PANEL_TITLE_CLASS}>
                            <Check className="size-4 text-butter-200" />
                            Admin review
                        </span>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {REVIEW.map((item) => (
                                <li
                                    key={item.label}
                                    className="flex items-center gap-2.5"
                                >
                                    {item.done ? (
                                        <span className="flex size-5 items-center justify-center rounded-full bg-butter-200 text-pine-950">
                                            <Check className="size-3" />
                                        </span>
                                    ) : (
                                        <Circle className="size-5 text-white/30" />
                                    )}
                                    <span
                                        className={
                                            item.done ? '' : 'text-white/55'
                                        }
                                    >
                                        {item.label}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-butter-200/40 px-2.5 py-1 text-[11px] font-medium text-butter-200">
                            <span className="size-1.5 animate-pulse rounded-full bg-current" />
                            Draft, awaiting review
                        </span>
                    </div>
                </Reveal>
            </div>
        </WelcomeFold>
    );
}
