import { useState } from 'react';
import DashboardCard from '@/components/all/dashboard-card';
import { formatCost, formatDate, formatNumber } from '@/lib/utilities';
import type { DailyUsage } from '@/types/usage';

/**
 * Transcription minutes per day on a white card: one series, one hue, bars
 * anchored to the baseline. Hovering (or focusing) a day shows its minutes
 * and estimated cost in the readout; the tables below are the full view.
 */
export default function UsageDailyChart({ days }: { days: DailyUsage[] }) {
    const [active, setActive] = useState<number | null>(null);
    const max = Math.max(...days.map((day) => day.minutes), 0);
    const shown = active === null ? null : days[active];

    return (
        <DashboardCard
            title="Transcription minutes per day"
            meta={
                <span aria-live="polite">
                    {shown
                        ? `${formatDate(shown.date)} · ${formatNumber(shown.minutes, 1)} min · ${formatCost(shown.cost)}`
                        : `Peak ${formatNumber(max, 1)} min`}
                </span>
            }
        >
            {max === 0 ? (
                <p className="py-12 text-center text-sm text-pine-600">
                    No transcription in this period.
                </p>
            ) : (
                <div
                    className="flex h-44 items-end gap-0.5 border-b border-pine-950/15"
                    onMouseLeave={() => setActive(null)}
                >
                    {days.map((day, position) => (
                        <button
                            key={day.date}
                            type="button"
                            className="group flex h-full min-w-0 flex-1 items-end focus-visible:outline-none"
                            aria-label={`${formatDate(day.date)}: ${formatNumber(day.minutes, 1)} minutes, ${formatCost(day.cost)}`}
                            onMouseEnter={() => setActive(position)}
                            onFocus={() => setActive(position)}
                            onBlur={() => setActive(null)}
                        >
                            <span
                                className={`block w-full rounded-t-[4px] transition-colors ${
                                    active === position
                                        ? 'bg-pine-900'
                                        : 'bg-pine-500/70 group-focus-visible:bg-pine-900'
                                }`}
                                style={{
                                    height: `${day.minutes > 0 ? Math.max(2, (day.minutes / max) * 100) : 0}%`,
                                }}
                            />
                        </button>
                    ))}
                </div>
            )}

            {days.length > 0 && (
                <div className="flex justify-between text-xs text-pine-600">
                    <span>{formatDate(days[0].date)}</span>
                    <span>{formatDate(days[days.length - 1].date)}</span>
                </div>
            )}
        </DashboardCard>
    );
}
