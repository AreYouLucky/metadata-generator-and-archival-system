<?php

namespace App\Jobs;

use App\Enums\DocumentExportFormat;
use App\Models\Document;
use App\Services\Documents\DocumentExporter;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Builds a document's DOCX or PDF for its current version, in the background
 * (pictures make the files a few megabytes). The page asks for the status and
 * downloads the file once it exists.
 */
class BuildDocumentExportJob implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public int $timeout = 180;

    public int $uniqueFor = 300;

    public function __construct(
        public Document $document,
        public DocumentExportFormat $format,
    ) {}

    /**
     * One build per document, format and version at a time.
     */
    public function uniqueId(): string
    {
        return DocumentExporter::path($this->document, $this->format);
    }

    public function handle(DocumentExporter $exporter): void
    {
        if (! Storage::disk('media')->exists(DocumentExporter::path($this->document, $this->format))) {
            $exporter->build($this->document, $this->format);
        }
    }

    public function failed(?Throwable $exception): void
    {
        Cache::put(self::failureKey($this->document, $this->format), true, now()->addMinutes(10));
        Log::warning('Document export failed', ['document_id' => $this->document->id, 'format' => $this->format->value, 'error' => $exception?->getMessage()]);
    }

    /**
     * Set when the build for this version failed, so the page stops waiting.
     */
    public static function failureKey(Document $document, DocumentExportFormat $format): string
    {
        return 'document-export-failed:'.DocumentExporter::path($document, $format);
    }
}
