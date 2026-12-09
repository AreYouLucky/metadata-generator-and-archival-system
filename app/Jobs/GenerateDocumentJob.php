<?php

namespace App\Jobs;

use App\Enums\DocumentKind;
use App\Enums\DocumentStatus;
use App\Enums\UsageKind;
use App\Models\Document;
use App\Models\RecordFrame;
use App\Models\UsageRecord;
use App\Services\AiService\AiServiceClient;
use App\Services\Documents\DocumentBrief;
use App\Services\Documents\DocumentHtml;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Writes an article or minutes from the document's source videos: one AI
 * call over what the archive already has for them (DocumentBrief), billed
 * to the author. The answer's blocks become the editable body.
 */
class GenerateDocumentJob implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    public int $timeout = 330;

    public int $uniqueFor = 600;

    public function __construct(public Document $document) {}

    /**
     * One writing at a time per document.
     */
    public function uniqueId(): string
    {
        return $this->document->id;
    }

    public function handle(AiServiceClient $client, DocumentBrief $brief, DocumentHtml $html): void
    {
        try {
            $result = $client->generateDocument($brief->payload($this->document));
        } catch (RequestException $exception) {
            // The AI service explains provider and validation failures in `detail`; don't retry those.
            $detail = $exception->response->json('detail');
            $this->markFailed(is_string($detail) ? $detail : 'The AI service could not write the document.');
            $this->fail($exception);

            return;
        }

        $frameIds = array_values(RecordFrame::query()
            ->whereIn('record_id', $this->document->records()->pluck('records.id'))
            ->get(['id'])
            ->map(fn (RecordFrame $frame): int => $frame->id)
            ->all());

        $this->document->forceFill([
            'title' => trim((string) ($result['title'] ?? '')) ?: $this->document->kind->label(),
            'body' => $html->fromBlocks($this->document, $result['blocks'] ?? [], $frameIds),
            'status' => DocumentStatus::Ready,
            'model' => $result['model'] ?? null,
            'error' => null,
        ])->save();

        $this->bill($result['usage'] ?? []);
    }

    public function failed(?Throwable $exception): void
    {
        if ($this->document->fresh()?->status === DocumentStatus::Generating) {
            $this->markFailed('Writing the document failed. Try again.');
        }

        Log::warning('Document generation failed', ['document_id' => $this->document->id, 'error' => $exception?->getMessage()]);
    }

    /**
     * The placeholder title shown while the AI writes.
     */
    public static function placeholderTitle(DocumentKind $kind): string
    {
        return $kind === DocumentKind::Article ? 'Writing your article…' : 'Writing the minutes…';
    }

    private function markFailed(string $message): void
    {
        $this->document->forceFill([
            'status' => DocumentStatus::Failed,
            'error' => mb_substr($message, 0, 255),
        ])->save();
    }

    /**
     * @param  list<array{kind: string, quantity: float, estimated_cost?: float|null}>  $usage
     */
    private function bill(array $usage): void
    {
        foreach ($usage as $item) {
            $kind = UsageKind::tryFrom($item['kind']);

            if ($kind === null || (float) $item['quantity'] <= 0) {
                continue;
            }

            UsageRecord::create([
                'user_id' => $this->document->created_by,
                'record_id' => null,
                'kind' => $kind,
                'quantity' => $item['quantity'],
                'estimated_cost' => $item['estimated_cost'] ?? null,
                'occurred_at' => now(),
            ]);
        }
    }
}
