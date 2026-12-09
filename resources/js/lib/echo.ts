import { configureEcho } from '@laravel/echo-react';
import type { ChannelAuthorizationCallback } from 'pusher-js';
import { authenticate } from '@/actions/Illuminate/Broadcasting/BroadcastController';
import { http } from '@/lib/utilities';

/**
 * Real-time updates over Reverb (Laravel's own WebSocket server; it speaks
 * the Pusher protocol, so the client library is pusher-js, but nothing goes
 * to the Pusher service).
 *
 * Import the hooks from here, never from '@laravel/echo-react' directly: this
 * module configures Echo the first time it loads, and only the pages that
 * listen for updates load it, so the WebSocket client (and pusher-js) stay
 * out of every other page's download. The socket itself only opens once a
 * component subscribes.
 *
 * The VITE_REVERB_* values are passed explicitly: echo-react reads them inside
 * node_modules, where Vite's pre-bundling leaves them undefined. Private
 * channels are authorised through axios so the request carries the current
 * XSRF cookie (a csrf meta tag would go stale after an Inertia login).
 */
type ChannelAuthorizationData = Parameters<ChannelAuthorizationCallback>[1] &
    object;

const reverbPort = Number(import.meta.env.VITE_REVERB_PORT ?? 8080);

configureEcho({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: import.meta.env.VITE_REVERB_HOST ?? window.location.hostname,
    wsPort: reverbPort,
    wssPort: reverbPort,
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
    enabledTransports: ['ws', 'wss'],
    authorizer: (channel: { name: string }) => ({
        authorize: (
            socketId: string,
            callback: ChannelAuthorizationCallback,
        ) => {
            http.post<ChannelAuthorizationData>(authenticate.url(), {
                socket_id: socketId,
                channel_name: channel.name,
            })
                .then((response) => callback(null, response.data))
                .catch((error: Error) => callback(error, null));
        },
    }),
});

export { useConnectionStatus, useEcho } from '@laravel/echo-react';
