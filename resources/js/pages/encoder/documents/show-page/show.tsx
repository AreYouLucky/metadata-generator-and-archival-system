import { Head, router } from '@inertiajs/react';
import type { ClassicEditor } from 'ckeditor5';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import PinePage from '@/components/all/pine-page';
import {
    useRetryDocument,
    useUpdateDocument,
    useUploadDocumentImage,
} from '@/hooks/use-documents';
import { useEditorRewrite } from '@/hooks/use-editor-rewrite';
import { getErrorMessage } from '@/lib/utilities';
import { index, show } from '@/routes/documents';
import type {
    DocumentDetail,
    DocumentPicture,
    DocumentSource,
} from '@/types/documents';
import DocumentEditor from './partials/document-editor';
import DocumentPicturePanel from './partials/document-picture-panel';
import DocumentTitleBar from './partials/document-title-bar';
import DocumentWritingState from './partials/document-writing-state';
import RewriteDialog from './partials/rewrite-dialog';

type Props = {
    document: DocumentDetail;
    sources: DocumentSource[];
    uploads: DocumentPicture[];
};

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** While the AI writes, check every few seconds. */
const POLL_MS = 3000;
const TITLE_SAVE_DELAY_MS = 800;

/**
 * One article or minutes: edit it in CKEditor with pictures from its videos
 * (or uploaded) dragged into place, and download it as Word or PDF.
 * Everything saves itself.
 */
export default function DocumentShow({ document, sources, uploads }: Props) {
    const update = useUpdateDocument(document.id);
    const retry = useRetryDocument();
    const uploadImage = useUploadDocumentImage(document.id);
    const editorRef = useRef<ClassicEditor | null>(null);
    const [title, setTitle] = useState(document.title);
    const [titleFor, setTitleFor] = useState(document.status);
    const [saveState, setSaveState] = useState<SaveState>('idle');
    const [words, setWords] = useState<number | null>(null);
    const isTitleEdited = useRef(false);
    const rewrite = useEditorRewrite(document.id, () => editorRef.current);

    // The title arrives with the finished document: take it once writing ends.
    if (titleFor !== document.status) {
        setTitleFor(document.status);
        setTitle(document.title);
    }

    const save = async (changes: { title?: string; body?: string }) => {
        setSaveState('saving');

        try {
            await update.mutateAsync(changes);
            setSaveState('saved');
        } catch (error) {
            setSaveState('error');
            throw error;
        }
    };

    useEffect(() => {
        if (document.status !== 'generating') {
            return;
        }

        const timer = window.setInterval(
            () => router.reload({ only: ['document', 'sources', 'uploads'] }),
            POLL_MS,
        );

        return () => window.clearInterval(timer);
    }, [document.status]);

    useEffect(() => {
        if (!isTitleEdited.current || title.trim() === '') {
            return;
        }

        const timer = window.setTimeout(
            () => void save({ title: title.trim() }).catch(() => undefined),
            TITLE_SAVE_DELAY_MS,
        );

        return () => window.clearTimeout(timer);
        // `save` is recreated each render; only a title change should save.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [title]);

    const insertPicture = (url: string, alt: string) => {
        const editor = editorRef.current;

        if (!editor) {
            return;
        }

        editor.execute('insertImage', { source: [{ src: url, alt }] });
        editor.editing.view.focus();
    };

    const uploadPhotos = async (files: File[]) => {
        try {
            for (const file of files) {
                await uploadImage.mutateAsync(file);
            }
        } catch (error) {
            toast.error(
                getErrorMessage(error, 'The photo could not be uploaded.'),
            );
        }

        router.reload({ only: ['uploads'] });
    };

    return (
        <>
            <Head title={title || document.title} />
            <PinePage className="gap-8">
                <DocumentTitleBar
                    document={document}
                    title={title}
                    onTitleChange={(value) => {
                        isTitleEdited.current = true;
                        setTitle(value);
                    }}
                    saveState={saveState}
                    words={words}
                    beforeExport={() =>
                        save({
                            title: title.trim() || document.title,
                            ...(editorRef.current
                                ? { body: editorRef.current.getData() }
                                : {}),
                        })
                    }
                />

                {document.status === 'ready' ? (
                    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
                        <DocumentEditor
                            initialHtml={document.body}
                            onSave={(body) => save({ body })}
                            upload={(file) => uploadImage.mutateAsync(file)}
                            onReady={(editor) => {
                                editorRef.current = editor;
                            }}
                            onWordCount={setWords}
                            onRewrite={rewrite.start}
                        />
                        <DocumentPicturePanel
                            sources={sources}
                            uploads={uploads}
                            isUploading={uploadImage.isPending}
                            onUpload={(files) => void uploadPhotos(files)}
                            onInsert={insertPicture}
                        />
                    </div>
                ) : (
                    <DocumentWritingState
                        status={document.status}
                        error={document.error}
                        isRetrying={retry.isPending}
                        onRetry={() =>
                            retry.mutate(document.id, {
                                onSuccess: () => router.reload(),
                                onError: (error) =>
                                    toast.error(getErrorMessage(error)),
                            })
                        }
                    />
                )}
            </PinePage>
            <RewriteDialog
                open={rewrite.session !== null}
                label={rewrite.session?.choice.label ?? ''}
                original={rewrite.session?.original ?? ''}
                suggestion={rewrite.suggestion}
                error={rewrite.error}
                isWorking={rewrite.isWorking}
                onReplace={rewrite.replace}
                onRetry={() => void rewrite.retry()}
                onClose={rewrite.close}
            />
        </>
    );
}

DocumentShow.layout = (props: Props) => ({
    breadcrumbs: [
        { title: 'Documents', href: index() },
        { title: props.document.title, href: show(props.document.id) },
    ],
});
