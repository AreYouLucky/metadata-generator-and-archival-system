import { Link } from '@inertiajs/react';
import { ArrowLeft, Check, CloudAlert } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { formatNumber } from '@/lib/utilities';
import { index } from '@/routes/documents';
import type { DocumentDetail } from '@/types/documents';
import DownloadButton from './download-button';

type Props = {
    document: DocumentDetail;
    title: string;
    onTitleChange: (title: string) => void;
    saveState: 'idle' | 'saving' | 'saved' | 'error';
    words: number | null;
    beforeExport: () => Promise<unknown>;
};

/**
 * Above the editor: back to the list, the editable title, whether the latest
 * changes are saved, the word count, and the Word and PDF downloads.
 */
export default function DocumentTitleBar({
    document,
    title,
    onTitleChange,
    saveState,
    words,
    beforeExport,
}: Props) {
    return (
        <header className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={index()}
                    className="inline-flex items-center gap-2 text-sm font-medium text-pine-100/80 transition hover:text-white"
                >
                    <ArrowLeft className="size-4" aria-hidden />
                    All documents
                </Link>
                {document.status === 'ready' && (
                    <div className="flex flex-wrap items-center gap-2">
                        <span
                            aria-live="polite"
                            className="mr-2 inline-flex items-center gap-1.5 text-xs text-pine-100/75"
                        >
                            {saveState === 'saving' && (
                                <>
                                    <Spinner className="size-3.5" /> Saving…
                                </>
                            )}
                            {saveState === 'saved' && (
                                <>
                                    <Check
                                        className="size-3.5 text-butter-200"
                                        aria-hidden
                                    />
                                    Saved
                                </>
                            )}
                            {saveState === 'error' && (
                                <>
                                    <CloudAlert
                                        className="size-3.5 text-red-300"
                                        aria-hidden
                                    />
                                    Not saved. Check your connection.
                                </>
                            )}
                            {words !== null &&
                                ` · ${formatNumber(words)} words`}
                        </span>
                        <DownloadButton
                            documentId={document.id}
                            format="docx"
                            beforeExport={beforeExport}
                        />
                        <DownloadButton
                            documentId={document.id}
                            format="pdf"
                            beforeExport={beforeExport}
                        />
                    </div>
                )}
            </div>
            <p className="text-xs font-semibold tracking-wide text-butter-200 uppercase">
                {document.kind === 'article' ? 'Article' : 'Minutes'}
                {document.project && ` · ${document.project.title}`}
            </p>
            {document.status === 'ready' ? (
                // A textarea that grows with the text, so a long headline wraps
                // instead of running off the page. Enter doesn't add a line.
                <textarea
                    value={title}
                    onChange={(event) =>
                        onTitleChange(
                            event.target.value.replace(/\s*\n\s*/g, ' '),
                        )
                    }
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                        }
                    }}
                    rows={1}
                    maxLength={250}
                    aria-label="Title"
                    className="field-sizing-content w-full min-w-0 resize-none overflow-hidden border-0 border-b border-transparent bg-transparent p-0 font-display text-3xl leading-tight font-extrabold text-balance wrap-break-word text-white uppercase transition outline-none hover:border-white/20 focus:border-butter-200 sm:text-4xl xl:text-5xl"
                />
            ) : (
                <h1 className="font-display text-3xl leading-tight font-extrabold text-balance wrap-break-word uppercase sm:text-4xl xl:text-5xl">
                    {document.title}
                </h1>
            )}
        </header>
    );
}
