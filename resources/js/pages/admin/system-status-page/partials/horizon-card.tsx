import { ExternalLink, Layers } from 'lucide-react';
import StatusCard from './status-card';

type Props = {
    horizonUrl: string;
};

/**
 * The background queue: a pointer to Horizon, where jobs, failures and
 * throughput are watched.
 */
export default function HorizonCard({ horizonUrl }: Props) {
    return (
        <StatusCard
            title="Queue (Horizon)"
            description="Background jobs, failures and throughput. Admins only."
            icon={Layers}
        >
            <p className="text-sm leading-relaxed text-pine-700">
                Live updates are sent through the queue, so if test pings never
                arrive, check here that the{' '}
                <code className="rounded bg-pine-50 px-1.5 py-0.5 font-mono text-xs text-pine-900">
                    horizon
                </code>{' '}
                container is running.
            </p>
            <a
                href={horizonUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-pine-900 px-5 text-sm font-semibold text-white transition hover:bg-pine-700 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
                Open Horizon
                <ExternalLink className="size-4" aria-hidden />
            </a>
        </StatusCard>
    );
}
