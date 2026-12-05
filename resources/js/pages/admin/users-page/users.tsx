import { Head, usePage } from '@inertiajs/react';
import PinePage from '@/components/all/pine-page';
import SimplePagination from '@/components/all/simple-pagination';
import { formatNumber } from '@/lib/utilities';
import { index } from '@/routes/admin/users';
import type { Paginated } from '@/types/pagination';
import type { AdminUserRow, UserFilters } from '@/types/users';
import CreateUserDialog from './partials/create-user-dialog';
import UserRow from './partials/user-row';
import UsersFilters from './partials/users-filters';

type Props = {
    users: Paginated<AdminUserRow>;
    filters: UserFilters;
    defaultDailyMinutes: number;
};

const HEAD_CELL = 'px-5 py-4 font-medium';

/**
 * Admin user management: staff accounts are created here, roles, daily
 * processing limits and active status change inline. Viewers sign up
 * themselves.
 */
export default function Users({ users, filters, defaultDailyMinutes }: Props) {
    const currentUserId = usePage().props.auth.user?.id;

    return (
        <>
            <Head title="Users" />
            <PinePage>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <header className="grid max-w-3xl gap-4">
                        <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                            Users
                        </h1>
                        <p className="text-base leading-relaxed text-pine-100/80">
                            Create encoder and admin accounts, change roles and
                            deactivate accounts. Viewers sign up themselves.{' '}
                            <span className="font-semibold text-white tabular-nums">
                                {formatNumber(users.total)}
                            </span>{' '}
                            {users.total === 1 ? 'account' : 'accounts'}.
                        </p>
                    </header>
                    <CreateUserDialog
                        defaultDailyMinutes={defaultDailyMinutes}
                    />
                </div>

                <UsersFilters filters={filters} />

                {users.data.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-14 text-center">
                        <p className="font-display text-3xl leading-none font-extrabold uppercase">
                            No users match
                        </p>
                        <p className="mt-3 text-sm text-pine-200/80">
                            Try another name or email, or pick another role.
                        </p>
                    </div>
                ) : (
                    <div className="theme-butter overflow-x-auto rounded-2xl border border-pine-950/10 bg-white text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)]">
                        <table className="w-full text-sm">
                            <thead className="border-b border-pine-950/10 bg-pine-50 text-left text-xs text-pine-600">
                                <tr>
                                    <th scope="col" className={HEAD_CELL}>
                                        Name
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Role
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Records
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Daily minutes
                                    </th>
                                    <th scope="col" className={HEAD_CELL}>
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-pine-950/10">
                                {users.data.map((user) => (
                                    <UserRow
                                        key={user.id}
                                        user={user}
                                        isSelf={user.id === currentUserId}
                                        defaultDailyMinutes={
                                            defaultDailyMinutes
                                        }
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <SimplePagination page={users} />
            </PinePage>
        </>
    );
}

Users.layout = {
    breadcrumbs: [{ title: 'Users', href: index() }],
};
