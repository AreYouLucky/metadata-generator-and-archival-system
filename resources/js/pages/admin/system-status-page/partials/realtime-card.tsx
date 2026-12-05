import { useConnectionStatus } from '@laravel/echo-react';
import { Radio, Send, Workflow } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useSendSystemPing } from '@/hooks/use-send-system-ping';
import { useSystemPings } from '@/hooks/use-system-pings';
import { formatClockTime, getErrorMessage } from '@/lib/utilities';
import type { PingTarget } from '@/types/system';
import StatusCard from './status-card';
import StatusLamp from './status-lamp';
import type { LampState } from './status-lamp';

type Props = {
    className?: string;
};

const SOURCE_LABELS = {
    laravel: 'Laravel',
    'ai-worker': 'AI worker (signed callback)',
} as const;

/** Connected is green, on its way is butter, anything else is down. */
function lampFor(status: string): LampState {
    if (status === 'connected') {
        return 'ok';
    }

    return status === 'connecting' || status === 'reconnecting'
        ? 'waiting'
        : 'down';
}

/**
 * The WebSocket (Reverb): its connection state, two test pings (straight
 * from Laravel, or round-tripped through the AI service), and the pings
 * received so far with their round-trip time.
 */
export default function RealtimeCard({ className }: Props) {
    const status = useConnectionStatus();
    const { pings, trackSent } = useSystemPings();
    const sendPing = useSendSystemPing();

    const send = (target: PingTarget) => {
        const startedAt = performance.now();

        sendPing.mutate(target, {
            onSuccess: ({ ping_id }) => trackSent(ping_id, target, startedAt),
            onError: (error) => toast.error(getErrorMessage(error)),
        });
    };

    const pendingTarget = sendPing.isPending ? sendPing.variables : null;

    return (
        <StatusCard
            title="Live updates"
            description="Send a test ping and watch it come back over the WebSocket (Reverb)."
            icon={Radio}
            aside={<StatusLamp state={lampFor(status)} label={status} />}
            className={className}
        >
            <div className="flex flex-wrap gap-2">
                <Button
                    className="rounded-full"
                    onClick={() => send('broadcast')}
                    disabled={sendPing.isPending}
                >
                    {pendingTarget === 'broadcast' ? <Spinner /> : <Send />}
                    Broadcast from Laravel
                </Button>
                <Button
                    variant="outline"
                    className="rounded-full"
                    onClick={() => send('ai_service')}
                    disabled={sendPing.isPending}
                >
                    {pendingTarget === 'ai_service' ? (
                        <Spinner />
                    ) : (
                        <Workflow />
                    )}
                    Round trip through the AI service
                </Button>
            </div>

            {pings.length === 0 ? (
                <p className="rounded-xl border border-dashed border-pine-950/20 p-8 text-center text-sm text-pine-600">
                    No pings received yet. Send one above.
                </p>
            ) : (
                <ul className="divide-y divide-pine-950/10 overflow-hidden rounded-xl border border-pine-950/10">
                    {pings.map((ping) => (
                        <li
                            key={ping.ping_id}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                        >
                            <div className="flex items-center gap-3">
                                <span
                                    className="size-2 rounded-full bg-emerald-500"
                                    aria-hidden
                                />
                                <span className="font-medium">
                                    {SOURCE_LABELS[ping.source]}
                                </span>
                                <code className="font-mono text-xs text-pine-600">
                                    {ping.ping_id.slice(0, 8)}
                                </code>
                            </div>
                            <div className="flex items-center gap-4 text-pine-600 tabular-nums">
                                {ping.roundTripMs !== null && (
                                    <span className="rounded-full bg-butter-200 px-2.5 py-0.5 text-xs font-semibold text-pine-900">
                                        {ping.roundTripMs} ms
                                    </span>
                                )}
                                <span>{formatClockTime(ping.received_at)}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </StatusCard>
    );
}
