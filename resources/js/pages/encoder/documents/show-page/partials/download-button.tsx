import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { useExportDocument } from '@/hooks/use-documents';
import type { DocumentExportFormat } from '@/types/documents';

type Props = {
    documentId: string;
    format: DocumentExportFormat;
    /** Saves pending edits first, so the file has the latest text. */
    beforeExport: () => Promise<unknown>;
};

/**
 * Download the document as DOCX or PDF: saves, has the file made in the
 * background, then starts the download.
 */
export default function DownloadButton({
    documentId,
    format,
    beforeExport,
}: Props) {
    const exportDocument = useExportDocument(documentId);

    return (
        <button
            type="button"
            disabled={exportDocument.isPending}
            onClick={() =>
                void beforeExport()
                    .then(() => exportDocument.mutateAsync(format))
                    .then((url) => window.location.assign(url))
                    .catch((error: unknown) =>
                        toast.error(
                            error instanceof Error
                                ? error.message
                                : 'The file could not be made.',
                        ),
                    )
            }
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 px-4 text-sm font-semibold text-white transition hover:border-white hover:bg-white hover:text-pine-950 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60"
        >
            {exportDocument.isPending ? (
                <Spinner className="size-4" />
            ) : (
                <Download className="size-4" aria-hidden />
            )}
            {format === 'docx' ? 'Word' : 'PDF'}
        </button>
    );
}
