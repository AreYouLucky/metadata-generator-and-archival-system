import { createInertiaApp } from '@inertiajs/react';
import type { ResolvedComponent } from '@inertiajs/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ComponentType, ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            retry: 1,
        },
    },
});

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

type Layout = ComponentType<{ children: ReactNode }>;

/**
 * Each layout loads on its own, the first time a page that uses it opens,
 * so a page downloads only its own layout: a guest on the welcome page never
 * fetches the sidebar, settings or sign-in screens.
 */
const layoutLoaders = {
    app: () => import('@/layouts/app-layout'),
    auth: () => import('@/layouts/auth-layout'),
    catalogue: () => import('@/layouts/catalogue-layout'),
    settings: () => import('@/layouts/settings/layout'),
} satisfies Record<string, () => Promise<{ default: Layout }>>;

type LayoutName = keyof typeof layoutLoaders;

const loadedLayouts: Partial<Record<LayoutName, Layout>> = {};

/** The layouts a page sits in, outermost first, from its component name. */
function layoutNamesFor(page: string): LayoutName[] {
    switch (true) {
        case page.startsWith('public/'):
            return [];
        case page.startsWith('user/'):
            return ['catalogue'];
        case page.startsWith('auth/'):
            return ['auth'];
        case page.startsWith('settings/'):
        case page.startsWith('encoder/settings/'):
            return ['app', 'settings'];
        default:
            return ['app'];
    }
}

async function loadLayouts(page: string): Promise<void> {
    await Promise.all(
        layoutNamesFor(page).map(async (name) => {
            loadedLayouts[name] ??= (await layoutLoaders[name]()).default;
        }),
    );
}

const pages = import.meta.glob<{ default: ResolvedComponent }>(
    './pages/**/*.tsx',
);

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    // The page and its layouts download side by side, so the layouts are
    // ready by the time `layout` below is asked for them.
    resolve: async (name) => {
        const [module] = await Promise.all([
            pages[`./pages/${name}.tsx`]?.(),
            loadLayouts(name),
        ]);

        if (!module) {
            throw new Error(`Page not found: ${name}`);
        }

        return module.default;
    },
    layout: (name) => {
        const layouts = layoutNamesFor(name).flatMap((layoutName) => {
            const layout = loadedLayouts[layoutName];

            return layout ? [layout] : [];
        });

        return layouts.length === 0 ? null : layouts;
    },
    strictMode: true,
    withApp(app) {
        return (
            <QueryClientProvider client={queryClient}>
                <TooltipProvider delayDuration={0}>
                    {app}
                    <Toaster />
                </TooltipProvider>
            </QueryClientProvider>
        );
    },
    progress: {
        // butter-300: the soft yellow accent (shows on the pine pages and the light ones).
        color: '#e6d8a2',
    },
});
