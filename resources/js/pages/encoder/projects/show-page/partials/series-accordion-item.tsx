import { CalendarDays, ChevronDown } from 'lucide-react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { formatDateRange, formatNumber, formatPlace } from '@/lib/utilities';
import type { ProjectSeriesItem } from '@/types/projects';
import SeriesVideoList from './series-video-list';

type Props = {
    projectId: string;
    series: ProjectSeriesItem;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

/**
 * One series as an accordion row: its title, dates, place and video count;
 * opening it shows the videos filed under it.
 */
export default function SeriesAccordionItem({
    projectId,
    series,
    open,
    onOpenChange,
}: Props) {
    const place = formatPlace(series.location, series.place);

    return (
        <Collapsible asChild open={open} onOpenChange={onOpenChange}>
            <li>
                <CollapsibleTrigger className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-pine-50/60 focus-visible:bg-pine-50/60 focus-visible:outline-none">
                    <ChevronDown
                        className="size-5 shrink-0 text-pine-500 transition-transform duration-200 group-data-[state=open]:rotate-180"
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
                <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                    <SeriesVideoList
                        projectId={projectId}
                        seriesId={series.id}
                        open={open}
                    />
                </CollapsibleContent>
            </li>
        </Collapsible>
    );
}
