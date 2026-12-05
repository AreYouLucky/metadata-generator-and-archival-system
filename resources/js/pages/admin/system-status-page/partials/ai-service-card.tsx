import { useQueryClient } from '@tanstack/react-query';
import { BrainCircuit, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
    aiServiceHealthKey,
    useAiServiceHealth,
} from '@/hooks/use-ai-service-health';
import { getErrorMessage } from '@/lib/utilities';
import StatusCard from './status-card';
import StatusLamp from './status-lamp';

/**
 * Health of the Python AI service: reachable or not, its version, the GPU
 * and the response time, with a button to check again.
 */
export default function AiServiceCard() {
    const queryClient = useQueryClient();
    const { data, error, isPending, isFetching } = useAiServiceHealth();

    const rows: [string, string][] = data?.reachable
        ? [
              ['Status', data.status ?? 'unknown'],
              ['Version', data.version ?? 'unknown'],
              [
                  'GPU (transcription)',
                  data.gpu
                      ? (data.gpu_name ?? 'available')
                      : 'not available (GPU worker not running)',
              ],
              ['Response time', `${data.latency_ms ?? '?'} ms`],
          ]
        : [];

    return (
        <StatusCard
            title="AI service"
            description="Signed request from Laravel to the Python service."
            icon={BrainCircuit}
            aside={
                <>
                    {isPending ? (
                        <StatusLamp state="waiting" label="Checking" />
                    ) : data?.reachable ? (
                        <StatusLamp state="ok" label="Reachable" />
                    ) : (
                        <StatusLamp state="down" label="Unreachable" />
                    )}
                    <Button
                        variant="outline"
                        size="icon"
                        className="rounded-full"
                        aria-label="Check again"
                        disabled={isFetching}
                        onClick={() =>
                            void queryClient.invalidateQueries({
                                queryKey: aiServiceHealthKey,
                            })
                        }
                    >
                        <RefreshCw
                            className={isFetching ? 'animate-spin' : ''}
                        />
                    </Button>
                </>
            }
        >
            {isPending ? (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
            ) : (
                <>
                    {rows.length > 0 && (
                        <dl className="grid divide-y divide-pine-950/10 rounded-xl bg-pine-50 text-sm">
                            {rows.map(([label, value]) => (
                                <div
                                    key={label}
                                    className="grid grid-cols-[10rem_1fr] gap-4 px-4 py-2.5"
                                >
                                    <dt className="text-pine-600">{label}</dt>
                                    <dd className="font-medium text-pine-950">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    )}

                    {(data?.error ?? error) && (
                        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
                            {data?.error ?? getErrorMessage(error)} Start it
                            with{' '}
                            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">
                                docker compose up ai-api
                            </code>
                            .
                        </p>
                    )}
                </>
            )}
        </StatusCard>
    );
}
