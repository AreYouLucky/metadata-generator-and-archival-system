import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { isNavHrefActive } from '@/lib/utilities';
import { cn, toUrl } from '@/lib/utils';
import type { NavItem } from '@/types';

/**
 * One section of the pine sidebar. An item stays highlighted (a white
 * pill) on the pages under it, such as a project or a record in the
 * workspace, unless it is marked `exact`.
 */
export function NavMain({
    items,
    label,
    className,
}: {
    items: NavItem[];
    label?: string;
    className?: string;
}) {
    const { currentUrl } = useCurrentUrl();

    return (
        <SidebarGroup
            className={cn(
                'px-3 py-0 group-data-[collapsible=icon]:px-2',
                className,
            )}
        >
            {label && (
                <SidebarGroupLabel className="mb-1.5 h-6 px-3 text-xs font-medium text-pine-300/80">
                    {label}
                </SidebarGroupLabel>
            )}
            <SidebarMenu className="gap-1">
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={
                                item.isActive ||
                                isNavHrefActive(
                                    toUrl(item.href),
                                    currentUrl,
                                    item.exact,
                                )
                            }
                            tooltip={{ children: item.title }}
                            className="h-10 gap-3 rounded-xl px-3 text-pine-100/85 hover:bg-white/8 hover:text-white data-[active=true]:bg-white data-[active=true]:font-semibold data-[active=true]:text-pine-950 data-[active=true]:shadow-[0_8px_20px_-10px_rgb(0_0_0/0.6)] data-[active=true]:hover:bg-white data-[active=true]:hover:text-pine-950 [&>svg]:text-pine-300 hover:[&>svg]:text-white data-[active=true]:[&>svg]:text-pine-700"
                        >
                            <Link href={item.href} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
