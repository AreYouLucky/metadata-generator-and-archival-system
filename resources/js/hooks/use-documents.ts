import { useMutation } from '@tanstack/react-query';
import { http } from '@/lib/utilities';
import { destroy, retry, store, update } from '@/routes/documents';
import {
    show as exportStatus,
    store as startExport,
} from '@/routes/documents/exports';
import { store as storeImage } from '@/routes/documents/images';
import {
    show as rewriteStatus,
    store as startRewrite,
} from '@/routes/documents/rewrites';
import type {
    DocumentExportFormat,
    DocumentKind,
    DocumentPicture,
    RewriteAction,
    RewriteTone,
    VideoSelection,
} from '@/types/documents';

type ExportStatus = {
    status: 'ready' | 'pending' | 'failed';
    download_url: string | null;
};

const EXPORT_POLL_MS = 1500;
const EXPORT_TIMEOUT_MS = 3 * 60_000;

/**
 * Ask the AI to write an article or minutes from the videos ticked on a
 * project page. The document is created at once and written in the
 * background; the response says where to follow it.
 */
export function useCreateDocument() {
    return useMutation({
        mutationFn: async (input: {
            kind: DocumentKind;
            projectId: string;
            selection: VideoSelection;
            instructions: string;
        }) =>
            (
                await http.post<{ id: string; url: string }>(store.url(), {
                    kind: input.kind,
                    project_id: input.projectId,
                    whole_project: input.selection.wholeProject,
                    series_ids: input.selection.seriesIds,
                    record_ids: input.selection.recordIds,
                    instructions: input.instructions.trim() || null,
                })
            ).data,
    });
}

/**
 * The editor's autosave: the title, the body, or both.
 */
export function useUpdateDocument(documentId: string) {
    return useMutation({
        mutationFn: async (changes: { title?: string; body?: string }) =>
            (
                await http.patch<{ updated_at: string }>(
                    update.url(documentId),
                    changes,
                )
            ).data,
    });
}

/** Write a failed document again, from the same videos. */
export function useRetryDocument() {
    return useMutation({
        mutationFn: async (documentId: string) =>
            (await http.post(retry.url(documentId))).data,
    });
}

export function useDeleteDocument() {
    return useMutation({
        mutationFn: async (documentId: string) =>
            (await http.delete(destroy.url(documentId))).data,
    });
}

/**
 * Upload a photo into the document (JPEG or PNG, up to 10 MB). Used by the
 * editor's upload adapter and the picture panel's "Upload" button.
 */
export function useUploadDocumentImage(documentId: string) {
    return useMutation({
        mutationFn: async (file: File) => {
            const data = new FormData();
            data.append('upload', file);

            return (
                await http.post<DocumentPicture>(
                    storeImage.url(documentId),
                    data,
                )
            ).data;
        },
    });
}

/**
 * Get a download link for the document as DOCX or PDF: the server builds the
 * file in the background, so this starts the build and then checks every
 * 1.5 seconds until the file is ready (or the build failed).
 */
export function useExportDocument(documentId: string) {
    return useMutation({
        mutationFn: async (format: DocumentExportFormat): Promise<string> => {
            const args = { document: documentId, format };
            let { data } = await http.post<ExportStatus>(startExport.url(args));
            const giveUpAt = Date.now() + EXPORT_TIMEOUT_MS;

            while (data.status === 'pending' && Date.now() < giveUpAt) {
                await new Promise((resolve) =>
                    setTimeout(resolve, EXPORT_POLL_MS),
                );
                data = (await http.get<ExportStatus>(exportStatus.url(args)))
                    .data;
            }

            if (data.status !== 'ready' || data.download_url === null) {
                throw new Error(
                    data.status === 'failed'
                        ? 'The file could not be made. Try again.'
                        : 'The file is taking too long. Try again in a minute.',
                );
            }

            return data.download_url;
        },
    });
}

type RewriteState =
    | { status: 'pending' }
    | { status: 'ready'; text: string }
    | { status: 'failed'; error: string };

const REWRITE_POLL_MS = 1000;
const REWRITE_TIMEOUT_MS = 90_000;

/**
 * The editor's AI menu: improve, rewrite, shorten or change the tone of a
 * highlighted passage. The server reworks it in the background; this checks
 * every second and resolves with the new text.
 */
export function useRewritePassage(documentId: string) {
    return useMutation({
        mutationFn: async (input: {
            action: RewriteAction;
            tone: RewriteTone | null;
            text: string;
        }): Promise<string> => {
            const { id } = (
                await http.post<{ id: string }>(
                    startRewrite.url(documentId),
                    input,
                )
            ).data;
            const giveUpAt = Date.now() + REWRITE_TIMEOUT_MS;
            let state: RewriteState = { status: 'pending' };

            while (state.status === 'pending' && Date.now() < giveUpAt) {
                await new Promise((resolve) =>
                    setTimeout(resolve, REWRITE_POLL_MS),
                );
                state = (
                    await http.get<RewriteState>(
                        rewriteStatus.url({
                            document: documentId,
                            rewrite: id,
                        }),
                    )
                ).data;
            }

            if (state.status === 'ready') {
                return state.text;
            }

            throw new Error(
                state.status === 'failed'
                    ? state.error
                    : 'The AI is taking too long. Try again.',
            );
        },
    });
}
