import { formatNumber } from '@/lib/utilities';
import type { AgencySummary } from '@/types/agencies';
import DeleteAgencyButton from './delete-agency-button';
import RenameAgencyButton from './rename-agency-button';

type Props = {
    unit: AgencySummary & { records_count: number };
    canManage: boolean;
};

/**
 * One production unit under its agency, hung off a pine rule: name,
 * acronym, video count, and (admins) rename and delete.
 */
export default function AgencyUnitRow({ unit, canManage }: Props) {
    return (
        <li className="flex items-center justify-between gap-3 border-l-2 border-pine-900/15 py-2 pl-4 text-sm transition-colors hover:border-pine-700">
            <span className="min-w-0">
                <span className="block truncate font-medium text-pine-950">
                    {unit.name}
                </span>
                <span className="text-xs text-pine-600">
                    {unit.acronym && (
                        <span className="mr-2 font-semibold text-pine-800">
                            {unit.acronym}
                        </span>
                    )}
                    {formatNumber(unit.records_count)}{' '}
                    {unit.records_count === 1 ? 'video' : 'videos'}
                </span>
            </span>
            {canManage && (
                <div className="flex shrink-0 items-center">
                    <RenameAgencyButton
                        id={unit.id}
                        name={unit.name}
                        acronym={unit.acronym}
                    />
                    <DeleteAgencyButton
                        id={unit.id}
                        name={unit.name}
                        inUse={unit.records_count > 0}
                    />
                </div>
            )}
        </li>
    );
}
