import { usePage } from '@inertiajs/react';

/**
 * The signed-in account "Ask me" chats as, or null for a guest. Kept apart
 * from the chat hooks so the floating button doesn't load the chat code (or
 * the WebSocket client) until the window is opened.
 */
export function useChatUser(): { id: number; role: string } | null {
    const user = usePage().props.auth.user;

    return user ? { id: user.id, role: user.role } : null;
}
