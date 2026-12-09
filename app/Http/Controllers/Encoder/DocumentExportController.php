<?php

namespace App\Http\Controllers\Encoder;

use App\Enums\DocumentExportFormat;
use App\Http\Controllers\Controller;
use App\Http\Requests\Encoder\ShowDocumentExportRequest;
use App\Http\Requests\Encoder\StoreDocumentExportRequest;
use App\Jobs\BuildDocumentExportJob;
use App\Models\Document;
use App\Services\Documents\DocumentExporter;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Download a document as DOCX or PDF: the file is built in the background for
 * the document's current text, the page polls the status, then downloads.
 * Each status check follows the current text, so edits made while waiting
 * get their own build instead of leaving the page waiting for an old one.
 */
class DocumentExportController extends Controller
{
    /**
     * Start the build (clearing an earlier failure), unless the file exists.
     */
    public function store(StoreDocumentExportRequest $request, Document $document): JsonResponse
    {
        $format = $request->exportFormat();
        Cache::forget(BuildDocumentExportJob::failureKey($document, $format));

        return $this->status($document, $format);
    }

    public function show(ShowDocumentExportRequest $request, Document $document): JsonResponse
    {
        return $this->status($document, $request->exportFormat());
    }

    /**
     * The file for the version the status check reported, so a save between
     * "ready" and the click doesn't lose the download.
     */
    public function download(ShowDocumentExportRequest $request, Document $document): BinaryFileResponse
    {
        $format = $request->exportFormat();
        $path = DocumentExporter::path($document, $format, $request->exportVersion());
        $disk = Storage::disk('media');
        abort_unless($disk->exists($path), 404);

        return response()->download($disk->path($path), DocumentExporter::downloadName($document, $format), [
            'Content-Type' => $format->mimeType(),
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /**
     * Ready (with a link to this version), failed, or pending, in which case a
     * build for the current text is queued (once: the job is unique).
     */
    private function status(Document $document, DocumentExportFormat $format): JsonResponse
    {
        $version = DocumentExporter::version($document);
        $ready = Storage::disk('media')->exists(DocumentExporter::path($document, $format, $version));
        $failed = ! $ready && Cache::has(BuildDocumentExportJob::failureKey($document, $format));

        if (! $ready && ! $failed) {
            BuildDocumentExportJob::dispatch($document, $format);
        }

        return response()->json([
            'status' => $ready ? 'ready' : ($failed ? 'failed' : 'pending'),
            'download_url' => $ready
                ? route('documents.exports.download', ['document' => $document, 'format' => $format->value, 'version' => $version])
                : null,
        ], $ready || $failed ? 200 : 202);
    }
}
