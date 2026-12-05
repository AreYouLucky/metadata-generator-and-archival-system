import { Head } from '@inertiajs/react';
import { Building2 } from 'lucide-react';
import { toast } from 'sonner';
import PinePage from '@/components/all/pine-page';
import { useCreateAgency } from '@/hooks/use-agencies';
import { formatNumber } from '@/lib/utilities';
import { index } from '@/routes/agencies';
import type { AdminAgency } from '@/types/agencies';
import AgencyCard from './partials/agency-card';
import AgencyFormDialog from './partials/agency-form-dialog';

type Props = {
    agencies: AdminAgency[];
    canManage: boolean;
};

/**
 * Producing agencies and their production units. Encoders browse the list;
 * admins add, rename and delete (only while unused).
 */
export default function Agencies({ agencies, canManage }: Props) {
    const createAgency = useCreateAgency();

    return (
        <>
            <Head title="Agencies" />
            <PinePage>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <header className="grid max-w-3xl gap-4">
                        <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                            Agencies
                        </h1>
                        <p className="text-base leading-relaxed text-pine-100/80">
                            The agencies that produce the videos, and their
                            production units. Projects and videos are credited
                            to them.{' '}
                            <span className="font-semibold text-white tabular-nums">
                                {formatNumber(agencies.length)}
                            </span>{' '}
                            in total.
                        </p>
                    </header>
                    {canManage && (
                        <AgencyFormDialog
                            trigger={
                                <button
                                    type="button"
                                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-pine-950 transition hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-pine-900 focus-visible:outline-none"
                                >
                                    <Building2 className="size-4" aria-hidden />
                                    New agency
                                </button>
                            }
                            heading="New agency"
                            explanation="A producing agency, e.g. a department or bureau."
                            submitLabel="Add agency"
                            pending={createAgency.isPending}
                            onSubmit={(values) =>
                                createAgency
                                    .mutateAsync(values)
                                    .then(() =>
                                        toast.success(`Added ${values.name}.`),
                                    )
                            }
                        />
                    )}
                </div>

                {agencies.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            No agencies yet
                        </p>
                        <p className="mt-3 text-sm text-pine-200/80">
                            {canManage
                                ? 'Add the producing agencies so projects and videos can be credited to them.'
                                : 'An admin adds the producing agencies.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid items-start gap-6 lg:grid-cols-2 2xl:grid-cols-3">
                        {agencies.map((agency) => (
                            <AgencyCard
                                key={agency.id}
                                agency={agency}
                                canManage={canManage}
                            />
                        ))}
                    </div>
                )}
            </PinePage>
        </>
    );
}

Agencies.layout = {
    breadcrumbs: [{ title: 'Agencies', href: index() }],
};
