import { Link } from '@inertiajs/react';
import { LogIn } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { useChatUser } from '@/hooks/use-chat-user';
import { cn } from '@/lib/utils';
import { login } from '@/routes';
import { useAskMeStore } from '@/stores/ask-me-store';
import AskMeMascot from './ask-me-mascot';

/**
 * The chat window's code (and the WebSocket client it listens on) loads the
 * first time someone signed in opens it, not with every page.
 */
const ChatPanel = lazy(() => import('./partials/chat-panel'));

/**
 * "Ask me": a floating button at the bottom right of every page that opens
 * the archive assistant in a floating window (A in the workspace, Esc
 * closes). It answers only from approved records this account may see.
 * Guests are asked to log in. The window stays mounted once opened, so a
 * half-typed question survives closing it; the conversation loads the first
 * time it opens, carrying on with the most recent saved chat.
 */
export default function AskMe() {
    const user = useChatUser();
    const open = useAskMeStore((state) => state.open);
    const setOpen = useAskMeStore((state) => state.setOpen);
    const [mounted, setMounted] = useState(open);

    useEffect(() => {
        if (open) {
            setMounted(true);
        }
    }, [open]);

    return (
        <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 text-foreground">
            {mounted && (
                <div
                    role="dialog"
                    aria-label="Ask me about the archive"
                    hidden={!open}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                            event.stopPropagation();
                            setOpen(false);
                        }
                    }}
                    className={cn(
                        'theme-butter pointer-events-auto w-[min(27rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-pine-950/25 [--color-card:var(--color-paper)]',
                        user ? 'h-[min(42rem,calc(100dvh-7rem))]' : 'h-auto',
                    )}
                >
                    {user ? (
                        <Suspense
                            fallback={
                                <div className="flex h-full items-center justify-center">
                                    <Spinner className="size-6 text-muted-foreground" />
                                </div>
                            }
                        >
                            <ChatPanel
                                userId={user.id}
                                active={open}
                                onClose={() => setOpen(false)}
                            />
                        </Suspense>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-4 p-6 text-center text-sm text-foreground/80">
                            <AskMeMascot className="size-36" />
                            <p>
                                Log in to ask about the archive’s videos: what
                                was said, what is shown, who speaks.
                            </p>
                            <Link
                                href={login()}
                                className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 font-semibold text-brand-foreground hover:brightness-110"
                            >
                                <LogIn className="size-4" aria-hidden />
                                Log in
                            </Link>
                        </div>
                    )}
                </div>
            )}
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                title="Ask me about the archive"
                className="pointer-events-auto flex items-center rounded-full border-2 border-white bg-pine-800 py-2 pr-4 pl-1 text-sm font-semibold text-white shadow-lg shadow-black/30 transition hover:bg-pine-700 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
                <AskMeMascot
                    waving={!open}
                    className="-my-8 -mr-3 -ml-3 size-20 -translate-y-4 drop-shadow-md"
                />
                {open ? 'Close' : 'Ask me'}
            </button>
        </div>
    );
}
