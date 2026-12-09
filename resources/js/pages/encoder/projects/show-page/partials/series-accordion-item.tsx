import { CalendarDays, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Checkbox } from '@/components/ui/checkbox';
import { useElementHeight } from '@/hooks/use-element-height';
import { formatDateRange, formatNumber, formatPlace } from '@/lib/utilities';
import { cn } from '@/lib/utils';
import type { VideoPicker } from '@/types/documents';
import type { ProjectSeriesItem } from '@/types/projects';
import SeriesVideoList from './series-video-list';

type Props = {
    projectId: string;
    series: ProjectSeriesItem;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    picker: VideoPicker;
};

/**
 * One series as an accordion row: its title, dates, place and video count;
 * opening it shows the videos filed under it.
 *
 * The panel slides open to the list's measured height and fades the list in,
 * and keeps following that height while it is open, so the list growing
 * (videos arriving, "Show more") eases too instead of jumping. The list mounts
 * on first open and stays mounted (inert while closed), so closing animates.
 */
export default function SeriesAccordionItem({
    projectId,
    series,
    open,
    onOpenChange,
    picker,
}: Props) {
    const place = formatPlace(series.location, series.place);
    const panel = useElementHeight<HTMLDivElement>();
    const [hasOpened, setHasOpened] = useState(open);

    if (open && !hasOpened) {
        setHasOpened(true);
    }

    return (
        <Collapsible asChild open={open} onOpenChange={onOpenChange}>
            <li>
                <div className="flex items-center">
                    <Checkbox
                        checked={
                            picker.selection.wholeProject ||
                            picker.selection.seriesIds.includes(series.id)
                        }
                        disabled={
                            picker.selection.wholeProject ||
                            series.records_count === 0
                        }
                        onCheckedChange={(value) =>
                            picker.setSeries(series.id, value === true)
                        }
                        aria-label={`Use every processed video in “${series.title}” in a document`}
                        className="ml-5 size-5 border-pine-950/30 data-[state=checked]:border-pine-800 data-[state=checked]:bg-pine-800"
                    />
                    <CollapsibleTrigger className="group flex min-w-0 flex-1 items-center gap-4 px-5 py-4 text-left transition-colors duration-300 hover:bg-pine-50/60 focus-visible:bg-pine-50/60 focus-visible:outline-none data-[state=open]:bg-pine-50/40">
                        <ChevronDown
                            className="size-5 shrink-0 text-pine-500 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                            aria-hidden
                        />
                        <span className="grid min-w-0 flex-1 gap-1">
                            <span className="truncate text-lg leading-snug font-semibold">
                                {series.title}
                            </span>
                            <span className="flex items-start gap-2 text-sm text-pine-700">
                                <CalendarDays
                                    className="mt-0.5 size-4 shrink-0 text-pine-500"
                                    aria-hidden
                                />
                                {formatDateRange(series.date, series.end_date)}
                                {place && ` · ${place}`}
                            </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-butter-200 px-2.5 py-0.5 text-xs font-medium text-pine-900 tabular-nums">
                            {formatNumber(series.records_count)}{' '}
                            {series.records_count === 1 ? 'video' : 'videos'}
                        </span>
                    </CollapsibleTrigger>
                </div>
                <CollapsibleContent forceMount inert={!open}>
                    <div
                        style={{ height: open ? panel.height : 0 }}
                        className="overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                    >
                        <div
                            ref={panel.ref}
                            className={cn(
                                'transition-[opacity,translate] ease-out motion-reduce:transition-none',
                                open
                                    ? 'translate-y-0 opacity-100 delay-75 duration-300'
                                    : '-translate-y-2 opacity-0 duration-200',
                            )}
                        >
                            {hasOpened && (
                                <SeriesVideoList
                                    projectId={projectId}
                                    seriesId={series.id}
                                    open={open}
                                    picker={picker}
                                />
                            )}
                        </div>
                    </div>
                </CollapsibleContent>
            </li>
        </Collapsible>
    );
}
