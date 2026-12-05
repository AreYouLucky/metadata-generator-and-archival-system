import { Link } from '@inertiajs/react';
import { ArrowUpRight, Globe } from 'lucide-react';
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { home as catalogue } from '@/routes/catalogue';

/**
 * The way out of the workspace to the catalogue viewers see, set apart from
 * the work pages as an outlined card with a butter globe. Collapsed, only
 * the globe shows (with a tooltip).
 */
export function NavCatalogue({ className }: { className?: string }) {
    return (
        <SidebarGroup
            className={cn(
                'px-3 py-0 group-data-[collapsible=icon]:px-2',
                className,
            )}
        >
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        size="lg"
                        tooltip={{ children: 'Public catalogue' }}
                        className="h-14 gap-3 rounded-xl border border-white/10 px-2.5 group-data-[collapsible=icon]:border-0 hover:border-butter-200/40 hover:bg-white/6"
                        asChild
                    >
                        <Link href={catalogue()}>
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-butter-200 text-pine-950">
                                <Globe className="size-4" aria-hidden />
                            </span>
                            <span className="grid min-w-0 flex-1 leading-tight">
                                <span className="truncate font-semibold text-white">
                                    Public catalogue
                                </span>
                                <span className="truncate text-xs text-pine-300">
                                    See what viewers see
                                </span>
                            </span>
                            <ArrowUpRight
                                className="size-4 shrink-0 text-pine-300"
                                aria-hidden
                            />
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarGroup>
    );
}
