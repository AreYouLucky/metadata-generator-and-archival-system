<?php

namespace App\Jobs;

use App\Enums\UsageKind;
use App\Models\Document;
use App\Models\UsageRecord;
use App\Services\AiService\AiServiceClient;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Cache;
use Throwable;

/**
 * Reworks a passage the author highlighted in the editor (improve, rewrite,
 * shorten, change tone). The result waits in the cache for the editor to
 * collect, then expires; nothing changes in the document until the author
 * accepts it. Billed to the author.
 */
class RewritePassageJob implements ShouldQueue
{
    use Queueable;

    public const array ACTIONS = ['improve', 'rewrite', 'shorten', 'tone'];

    public const array TONES = ['formal', 'neutral', 'friendly', 'persuasive'];

    /** How long a result (or a pending marker) stays to be collected. */
    public const int TTL_MINUTES = 10;

    public int $tries = 1;

    public int $timeout = 120;

    public function __construct(
        public Document $document,
        public string $rewriteId,
        public string $action,
        public ?string $tone,
        public string $text,
    ) {}

    public function handle(AiServiceClient $client): void
    {
        try {
            $result = $client->rewritePassage([
                'document_id' => $this->document->id,
                'kind' => $this->document->kind->value,
                'action' => $this->action,
                'tone' => $this->action === 'tone' ? $this->tone : null,
                'text' => $this->text,
            ]);
        } catch (RequestException $exception) {
            $detail = $exception->response->json('detail');
            $this->store(['status' => 'failed', 'error' => is_string($detail) ? $detail : 'The AI service could not rework the text.']);

            return;
        }

        $this->store(['status' => 'ready', 'text' => (string) ($result['text'] ?? '')]);
        $this->bill($result['usage'] ?? []);
    }

    public function failed(?Throwable $exception): void
    {
        $this->store(['status' => 'failed', 'error' => 'The AI service could not be reached. Try again.']);
    }

    public static function cacheKey(Document $document, string $rewriteId): string
    {
        return "document-rewrite:{$document->id}:{$rewriteId}";
    }

    /**
     * @param  array{status: string, text?: string, error?: string}  $state
     */
    private function store(array $state): void
    {
        Cache::put(self::cacheKey($this->document, $this->rewriteId), $state, now()->addMinutes(self::TTL_MINUTES));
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
