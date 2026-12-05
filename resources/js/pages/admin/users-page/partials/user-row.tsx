import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInitials } from '@/hooks/use-initials';
import { useUpdateUser } from '@/hooks/use-manage-users';
import type { UpdateUserInput } from '@/hooks/use-manage-users';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/lib/utilities';
import type { UserRole } from '@/types/auth';
import type { AdminUserRow } from '@/types/users';

type Props = {
    user: AdminUserRow;
    isSelf: boolean;
    defaultDailyMinutes: number;
};

/**
 * Role, daily processing limit and active status, saved as they change. Your
 * own role and status are locked so there is always an active admin.
 */
export default function UserRow({ user, isSelf, defaultDailyMinutes }: Props) {
    const update = useUpdateUser();
    const getInitials = useInitials();
    const [limit, setLimit] = useState(
        user.daily_processing_minutes_limit?.toString() ?? '',
    );

    const save = (input: UpdateUserInput) =>
        update.mutate(
            { userId: user.id, ...input },
            {
                onSuccess: (result) => toast.success(result.message),
                onError: (error) => toast.error(getErrorMessage(error)),
            },
        );

    const saveLimit = () => {
        const value = limit.trim() === '' ? null : Number(limit);

        if (
            value !== user.daily_processing_minutes_limit &&
            (value === null || Number.isInteger(value))
        ) {
            save({ daily_processing_minutes_limit: value });
        }
    };

    return (
        <tr
            className={cn(
                'transition-colors hover:bg-pine-50/60',
                !user.is_active && 'text-pine-500',
            )}
        >
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden
                        className={cn(
                            'grid size-10 shrink-0 place-items-center rounded-full text-xs font-semibold',
                            user.is_active
                                ? 'bg-butter-200 text-pine-950'
                                : 'bg-pine-100 text-pine-500',
                        )}
                    >
                        {getInitials(user.name)}
                    </span>
                    <div className="min-w-0">
                        <p
                            className={cn(
                                'font-semibold',
                                user.is_active
                                    ? 'text-pine-950'
                                    : 'text-pine-500',
                            )}
                        >
                            {user.name}
                            {isSelf && (
                                <span className="ml-2 rounded-full bg-pine-900 px-2 py-0.5 text-[0.65rem] font-semibold text-white">
                                    You
                                </span>
                            )}
                        </p>
                        <p className="truncate text-xs text-pine-600">
                            {user.email}
                        </p>
                    </div>
                </div>
            </td>
            <td className="px-5 py-3.5">
                <Select
                    value={user.role}
                    disabled={isSelf || update.isPending}
                    onValueChange={(role) => save({ role: role as UserRole })}
                >
                    <SelectTrigger
                        className="h-9 w-32 rounded-full"
                        aria-label={`Role of ${user.name}`}
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="encoder">Encoder</SelectItem>
                        <SelectItem value="user">Viewer</SelectItem>
                    </SelectContent>
                </Select>
            </td>
            <td className="px-5 py-3.5 text-pine-800 tabular-nums">
                {user.records_count}
            </td>
            <td className="px-5 py-3.5">
                {user.role === 'user' ? (
                    <span className="text-pine-500">—</span>
                ) : (
                    <Input
                        type="number"
                        min={0}
                        max={1440}
                        value={limit}
                        placeholder={`${defaultDailyMinutes} (default)`}
                        disabled={update.isPending}
                        className="h-9 w-36 rounded-full"
                        aria-label={`Daily processing minutes for ${user.name}`}
                        onChange={(event) => setLimit(event.target.value)}
                        onBlur={saveLimit}
                        onKeyDown={(event) =>
                            event.key === 'Enter' && saveLimit()
                        }
                    />
                )}
            </td>
            <td className="px-5 py-3.5">
                <div className="flex items-center gap-3">
                    <span
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
                            user.is_active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-pine-100 text-pine-600',
                        )}
                    >
                        <span
                            aria-hidden
                            className={cn(
                                'size-1.5 rounded-full',
                                user.is_active
                                    ? 'bg-emerald-500'
                                    : 'bg-pine-400',
                            )}
                        />
                        {user.is_active ? 'Active' : 'Deactivated'}
                    </span>
                    {!isSelf && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className={cn(
                                'rounded-full',
                                user.is_active
                                    ? 'text-red-700 hover:bg-red-50 hover:text-red-800'
                                    : 'text-pine-800',
                            )}
                            disabled={update.isPending}
                            onClick={() => save({ is_active: !user.is_active })}
                        >
                            {user.is_active ? 'Deactivate' : 'Reactivate'}
                        </Button>
                    )}
                </div>
            </td>
        </tr>
    );
}
