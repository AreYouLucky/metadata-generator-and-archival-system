import { FileText } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { formatNumber } from '@/lib/utilities';

type Props = {
    processedCount: number;
    /** More processed videos than this and "Whole project" can't be used. */
    maxVideos: number;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
};

/**
 * How to make an article or minutes from this project: tick videos or whole
 * series below, or the whole project here.
 */
export default function DocumentPickerIntro({
    processedCount,
    maxVideos,
    checked,
    onCheckedChange,
}: Props) {
    const isTooBig = processedCount > maxVideos;

    return (
        <section
            aria-label="Write an article or minutes"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-4"
        >
            <FileText className="size-6 shrink-0 text-butter-200" aria-hidden />
            <p className="min-w-0 flex-1 text-sm leading-relaxed text-pine-100/85">
                <span className="font-semibold text-white">
                    Write an article or minutes.
                </span>{' '}
                Tick processed videos or whole series below, then choose what to
                write. It is written from their transcripts and metadata.
            </p>
            <label className="flex cursor-pointer items-center gap-3 rounded-full border border-white/20 py-2 pr-4 pl-3 text-sm font-semibold text-white transition hover:border-white/50 has-disabled:cursor-not-allowed has-disabled:opacity-50">
                <Checkbox
                    checked={checked}
                    disabled={processedCount === 0 || isTooBig}
                    onCheckedChange={(value) => onCheckedChange(value === true)}
                    className="size-5 border-white/50 data-[state=checked]:border-butter-200 data-[state=checked]:bg-butter-200 data-[state=checked]:text-pine-950"
                />
                Whole project
                <span className="font-normal text-butter-200 tabular-nums">
                    {formatNumber(processedCount)} processed
                </span>
            </label>
            {isTooBig && (
                <p className="basis-full text-xs text-pine-100/70">
                    One document can use up to {maxVideos} videos, so tick
                    series or single videos instead of the whole project.
                </p>
            )}
        </section>
    );
}
