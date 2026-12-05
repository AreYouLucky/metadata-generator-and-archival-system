import { ScrollText } from 'lucide-react';
import { cn } from '@/lib/utils';
import Reveal from './reveal';

const SPEAKERS = {
    S1: { name: 'S1', dot: 'bg-pine-600' },
    S2: { name: 'S2', dot: 'bg-butter-400' },
} as const;

const TRANSCRIPT: {
    time: string;
    speaker: keyof typeof SPEAKERS;
    text: string;
}[] = [
    {
        time: '00:18:05',
        speaker: 'S1',
        text: 'Happy 80th birthday, Lola! Thank you for every Sunday lunch and every story.',
    },
    {
        time: '00:18:12',
        speaker: 'S2',
        text: 'Maligayang kaarawan po, Lola. Mahal na mahal ka namin.',
    },
    {
        time: '00:18:31',
        speaker: 'S1',
        text: 'Now let’s hear from the grandchildren who flew in all the way from Davao.',
    },
];

/** Waveform bar heights (0–1), a fixed pattern so every render matches. */
const WAVEFORM = Array.from(
    { length: 52 },
    (_, index) =>
        0.25 + 0.75 * Math.abs(Math.sin(index * 1.7) * Math.cos(index * 0.45)),
);

/** How far the sample playhead has got through the waveform. */
const PLAYED = 0.68;

/**
 * Sample transcript on white paper: one row per line with its time and
 * speaker, the line being spoken highlighted, and the clip's waveform with the playhead below.
 * Purely decorative sample content.
 */
export default function TranscriptPreview() {
    const lastLine = TRANSCRIPT.length - 1;

    return (
        <div className="flex h-full -rotate-1 flex-col rounded-2xl bg-white p-6 text-pine-950 shadow-[0_24px_50px_-20px_rgb(0_0_0/0.6)]">
            <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2 text-sm font-medium">
                    <ScrollText className="size-4 text-pine-600" />
                    Transcript
                    <span className="font-normal text-pine-700/60">
                        2 speakers, labelled automatically
                    </span>
                </span>
                <span className="flex rounded-full bg-pine-50 p-0.5 text-[11px] font-semibold">
                    <span className="rounded-full bg-pine-900 px-2.5 py-0.5 text-white">
                        EN
                    </span>
                    <span className="px-2.5 py-0.5 text-pine-700">FIL</span>
                </span>
            </div>

            <ol className="mt-3 space-y-0.5">
                {TRANSCRIPT.map((line, index) => {
                    const speaker = SPEAKERS[line.speaker];
                    const isCurrent = index === lastLine;

                    return (
                        <li key={line.time}>
                            <Reveal
                                delay={250 + index * 220}
                                className={cn(
                                    'grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-3 rounded-xl px-3 py-1.5',
                                    isCurrent &&
                                        'bg-butter-100 ring-1 ring-butter-300/70',
                                )}
                            >
                                <span className="flex items-center gap-2 text-xs font-semibold tabular-nums">
                                    <span className="text-pine-600">
                                        {line.time}
                                    </span>
                                    <span className="flex items-center gap-1 text-[11px] text-pine-700/70">
                                        <span
                                            className={cn(
                                                'size-2 rounded-full',
                                                speaker.dot,
                                            )}
                                        />
                                        {speaker.name}
                                    </span>
                                </span>
                                <p className="text-sm leading-relaxed">
                                    {line.text}
                                    {isCurrent && (
                                        <span className="ml-1 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-pine-600" />
                                    )}
                                </p>
                            </Reveal>
                        </li>
                    );
                })}
            </ol>

            <div className="mt-auto pt-4">
                <div className="relative flex h-6 items-center gap-[3px]">
                    {WAVEFORM.map((height, index) => (
                        <span
                            key={index}
                            className={cn(
                                'flex-1 rounded-full',
                                index / WAVEFORM.length < PLAYED
                                    ? 'bg-pine-600'
                                    : 'bg-pine-100',
                            )}
                            style={{ height: `${height * 100}%` }}
                        />
                    ))}
                    <span
                        className="absolute inset-y-[-4px] w-0.5 rounded-full bg-pine-950"
                        style={{ left: `${PLAYED * 100}%` }}
                    />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-pine-700/60 tabular-nums">
                    <span>00:18:05</span>
                    <span className="text-pine-900">00:18:31</span>
                    <span>00:18:48</span>
                </div>
            </div>
        </div>
    );
}
