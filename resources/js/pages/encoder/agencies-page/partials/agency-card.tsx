import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useCreateAgency } from '@/hooks/use-agencies';
import { formatNumber } from '@/lib/utilities';
import type { AdminAgency } from '@/types/agencies';
import AgencyFormDialog from './agency-form-dialog';
import AgencyUnitRow from './agency-unit-row';
import DeleteAgencyButton from './delete-agency-button';
import RenameAgencyButton from './rename-agency-button';

type Props = {
    agency: AdminAgency;
    canManage: boolean;
};

/** The agency's badge text: its acronym, or the initials of its name. */
function monogram(agency: AdminAgency): string {
    if (agency.acronym) {
        return agency.acronym;
    }

    return agency.name
        .split(/\s+/)
        .filter((word) => /^[A-Z]/.test(word))
        .slice(0, 3)
        .map((word) => word[0])
        .join('');
}

/**
 * One agency on a white card: a pine-and-butter monogram, the name, its counts, and
 * its production units below. Admins also get add unit, rename and delete.
 */
export default function AgencyCard({ agency, canManage }: Props) {
    const createAgency = useCreateAgency();
    const badge = monogram(agency);
    const counts = [
        [agency.projects_count, 'project', 'projects'],
        [agency.records_count, 'video', 'videos'],
        [agency.units.length, 'unit', 'units'],
    ] as const;

    return (
        <section className="theme-butter grid content-start gap-6 rounded-2xl border border-pine-950/10 bg-white p-6 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
            <header className="flex flex-wrap items-start gap-5">
                <span
                    aria-hidden
                    className={`grid h-16 min-w-16 shrink-0 place-items-center rounded-xl bg-pine-900 px-3 font-display leading-none font-black text-butter-200 ${badge.length > 4 ? 'text-xl' : 'text-3xl'}`}
                >
                    {badge || '—'}
                </span>
                <div className="grid min-w-0 flex-1 gap-2.5">
                    <h2 className="text-lg leading-snug font-semibold text-balance">
                        {agency.name}
                        {agency.acronym && (
                            <span className="sr-only"> ({agency.acronym})</span>
                        )}
                    </h2>
                    <ul className="flex flex-wrap gap-2 text-xs">
                        {counts.map(([count, one, many]) => (
                            <li
                                key={many}
                                className="rounded-full border border-pine-950/15 px-2.5 py-0.5 text-pine-700"
                            >
                                <span className="font-semibold text-pine-950 tabular-nums">
                                    {formatNumber(count)}
                                </span>{' '}
                                {count === 1 ? one : many}
                            </li>
                        ))}
                    </ul>
                </div>
                {canManage && (
                    <div className="flex items-center">
                        <RenameAgencyButton
                            id={agency.id}
                            name={agency.name}
                            acronym={agency.acronym}
                        />
                        <DeleteAgencyButton
                            id={agency.id}
                            name={agency.name}
                            inUse={
                                agency.records_count > 0 ||
                                agency.projects_count > 0 ||
                                agency.units.length > 0
                            }
                        />
                    </div>
                )}
            </header>

            <div className="grid gap-3">
                <h3 className="text-xs font-medium text-pine-600">
                    Production units
                </h3>
                {agency.units.length === 0 ? (
                    <p className="text-sm text-pine-600">
                        No production units.
                    </p>
                ) : (
                    <ul className="grid gap-1">
                        {agency.units.map((unit) => (
                            <AgencyUnitRow
                                key={unit.id}
                                unit={unit}
                                canManage={canManage}
                            />
                        ))}
                    </ul>
                )}
                {canManage && (
                    <AgencyFormDialog
                        trigger={
                            <button
                                type="button"
                                className="mt-1 inline-flex h-9 w-fit items-center gap-2 rounded-full border border-dashed border-pine-950/25 px-4 text-xs font-semibold text-pine-800 transition hover:border-pine-900 hover:bg-pine-900 hover:text-butter-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <Plus className="size-3.5" aria-hidden />
                                Add unit
                            </button>
                        }
                        heading={`New unit of ${agency.acronym ?? agency.name}`}
                        explanation="A production unit (division or office) inside this agency."
                        submitLabel="Add unit"
                        pending={createAgency.isPending}
                        onSubmit={(values) =>
                            createAgency
                                .mutateAsync({
                                    ...values,
                                    parent_id: agency.id,
                                })
                                .then(() =>
                                    toast.success(`Added ${values.name}.`),
                                )
                        }
                    />
                )}
            </div>
        </section>
    );
}
