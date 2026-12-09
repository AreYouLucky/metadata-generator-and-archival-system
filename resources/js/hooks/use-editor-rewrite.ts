import { ModelLiveRange } from 'ckeditor5';
import type { ClassicEditor } from 'ckeditor5';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRewritePassage } from '@/hooks/use-documents';
import { getErrorMessage } from '@/lib/utilities';
import type { RewriteChoice } from '@/types/documents';

/** The longest passage the server accepts (about a page). */
const MAX_PASSAGE = 6000;

type Session = {
    choice: RewriteChoice;
    original: string;
    /** Follows the highlighted text while the author waits, even if they type elsewhere. */
    range: ModelLiveRange;
};

/**
 * Plain text of an HTML fragment, one paragraph per block (a list item or
 * table cell counts as one), separated by blank lines.
 */
function toPlainText(html: string): string {
    const body = new DOMParser().parseFromString(html, 'text/html').body;
    const blocks = Array.from(
        body.querySelectorAll('p, h2, h3, h4, li, figcaption, td, th'),
    )
        .map((block) => (block.textContent ?? '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);

    return blocks.length > 0
        ? blocks.join('\n\n')
        : (body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function toHtmlParagraphs(text: string): string {
    return text
        .split(/\n{2,}/)
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => {
            const holder = document.createElement('p');
            holder.textContent = part;

            return holder.outerHTML;
        })
        .join('');
}

/**
 * The editor's AI menu on highlighted text: takes the selection, asks the
 * server for the new version, and on "Replace" puts it where the highlight
 * was (one undo step).
 */
export function useEditorRewrite(
    documentId: string,
    getEditor: () => ClassicEditor | null,
) {
    const rewrite = useRewritePassage(documentId);
    const [session, setSession] = useState<Session | null>(null);
    const [suggestion, setSuggestion] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const ask = (choice: RewriteChoice, original: string) => {
        setSuggestion(null);
        setError(null);
        rewrite.mutate(
            { action: choice.action, tone: choice.tone, text: original },
            {
                onSuccess: setSuggestion,
                onError: (failure) =>
                    setError(
                        failure instanceof Error && !('isAxiosError' in failure)
                            ? failure.message
                            : getErrorMessage(failure),
                    ),
            },
        );
    };

    const start = (choice: RewriteChoice) => {
        const editor = getEditor();
        const selection = editor?.model.document.selection;
        const range = selection?.getFirstRange();

        if (!editor || !selection || !range || selection.isCollapsed) {
            toast.info('Highlight the text you want to change first.');

            return;
        }

        const original = toPlainText(
            editor.data.stringify(editor.model.getSelectedContent(selection)),
        );

        if (original === '') {
            toast.info('Highlight some text, not only a picture.');

            return;
        }

        if (original.length > MAX_PASSAGE) {
            toast.info('Highlight a shorter passage (up to about a page).');

            return;
        }

        session?.range.detach();
        setSession({
            choice,
            original,
            range: ModelLiveRange.fromRange(range),
        });
        ask(choice, original);
    };

    const close = () => {
        session?.range.detach();
        setSession(null);
        setSuggestion(null);
        setError(null);
    };

    const replace = () => {
        const editor = getEditor();

        if (!editor || !session || suggestion === null) {
            return;
        }

        editor.model.change((writer) => {
            const range = session.range.toRange();
            const paragraphs = suggestion
                .split(/\n{2,}/)
                .filter((part) => part.trim());
            const content =
                paragraphs.length === 1
                    ? writer.createText(paragraphs[0].trim())
                    : editor.data.parse(toHtmlParagraphs(suggestion));

            editor.model.insertContent(content, range);
        });
        editor.editing.view.focus();
        close();
    };

    return {
        session,
        suggestion,
        error,
        isWorking: rewrite.isPending,
        start,
        replace,
        retry: () => session && ask(session.choice, session.original),
        close,
    };
}
