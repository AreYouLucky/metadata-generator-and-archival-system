import { Head } from '@inertiajs/react';
import PinePage from '@/components/all/pine-page';
import { show } from '@/routes/admin/system';
import AiServiceCard from './partials/ai-service-card';
import HorizonCard from './partials/horizon-card';
import RealtimeCard from './partials/realtime-card';

type Props = {
    horizonUrl: string;
};

/**
 * Admin system status: is the AI service answering, where to watch the
 * queue, and do live updates make it back over the WebSocket.
 */
export default function SystemStatus({ horizonUrl }: Props) {
    return (
        <>
            <Head title="System status" />
            <PinePage>
                <header className="grid max-w-3xl gap-4">
                    <h1 className="font-display text-6xl leading-[0.85] font-black uppercase sm:text-7xl">
                        System status
                    </h1>
                    <p className="text-base leading-relaxed text-pine-100/80">
                        Check that the AI service, the queue and live updates
                        are working.
                    </p>
                </header>
                <div className="grid items-start gap-8 lg:grid-cols-2">
                    <AiServiceCard />
                    <HorizonCard horizonUrl={horizonUrl} />
                    <RealtimeCard className="lg:col-span-2" />
                </div>
            </PinePage>
        </>
    );
}

SystemStatus.layout = {
    breadcrumbs: [{ title: 'System status', href: show() }],
};
