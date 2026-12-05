import { cn } from '@/lib/utils';

export type LampState = 'ok' | 'waiting' | 'down';

const TONES: Record<LampState, { dot: string; label: string; text: string }> = {
    ok: {
        dot: 'bg-emerald-500',
        label: 'bg-emerald-100',
        text: 'text-emerald-800',
    },
    waiting: {
        dot: 'bg-butter-400',
        label: 'bg-butter-100',
        text: 'text-pine-900',
    },
    down: { dot: 'bg-red-500', label: 'bg-red-100', text: 'text-red-800' },
};

/**
 * A signal light with its label: green when the service answers, butter
 * while checking or connecting, red when it is down. The green one pulses.
 */
export default function StatusLamp({
    state,
    label,
}: {
    state: LampState;
    label: string;
}) {
    const tone = TONES[state];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold capitalize',
                tone.label,
                tone.text,
            )}
        >
            <span className="relative flex size-2.5" aria-hidden>
                {state === 'ok' && (
                    <span
                        className={cn(
                            'absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden',
                            tone.dot,
                        )}
                    />
                )}
                <span
                    className={cn(
                        'relative inline-flex size-2.5 rounded-full',
                        tone.dot,
                    )}
                />
            </span>
            {label}
        </span>
    );
}
