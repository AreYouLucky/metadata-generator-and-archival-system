import { Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useUpdateAgency } from '@/hooks/use-agencies';
import AgencyFormDialog from './agency-form-dialog';

type Props = {
    id: number;
    name: string;
    acronym: string | null;
};

/**
 * Rename an agency or unit (admins): a pencil that opens the form dialog.
 */
export default function RenameAgencyButton({ id, name, acronym }: Props) {
    const updateAgency = useUpdateAgency();

    return (
        <AgencyFormDialog
            trigger={
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 rounded-full text-pine-700 hover:bg-pine-950/5 hover:text-pine-950"
                    aria-label={`Rename ${name}`}
                    title={`Rename ${name}`}
                >
                    <Pencil aria-hidden />
                </Button>
            }
            heading="Rename"
            explanation="The new name shows everywhere it is used."
            submitLabel="Save"
            pending={updateAgency.isPending}
            initial={{ name, acronym: acronym ?? '' }}
            onSubmit={(values) =>
                updateAgency
                    .mutateAsync({ id, ...values })
                    .then(() => toast.success(`Saved ${values.name}.`))
            }
        />
    );
}
