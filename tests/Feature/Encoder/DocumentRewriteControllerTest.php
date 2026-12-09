<?php

namespace Tests\Feature\Encoder;

use App\Enums\UsageKind;
use App\Jobs\RewritePassageJob;
use App\Models\Document;
use App\Models\UsageRecord;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use Tests\TestCase;

class DocumentRewriteControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_highlighted_passage_is_reworked_in_the_background_and_collected_by_the_editor(): void
    {
        Http::preventStrayRequests();
        Http::fake(['http://ai-api.test/generate/rewrite' => Http::response([
            'model' => 'gpt-6.2-sol',
            'text' => 'The council approved the budget.',
            'usage' => [['kind' => 'llm_output_tokens', 'quantity' => 120, 'estimated_cost' => 0.001, 'model' => 'gpt-6.2-sol']],
        ])]);
        $document = Document::factory()->minutes()->create();

        $id = $this->actingAs($document->creator)
            ->postJson(route('documents.rewrites.store', $document), ['action' => 'tone', 'tone' => 'formal', 'text' => "They OK'd it."])
            ->assertAccepted()
            ->json('id');

        Http::assertSent(fn (Request $request): bool => $request['document_id'] === $document->id
            && $request['kind'] === 'minutes'
            && $request['action'] === 'tone'
            && $request['tone'] === 'formal'
            && $request['text'] === "They OK'd it.");
        $this->getJson(route('documents.rewrites.show', [$document, $id]))
            ->assertOk()
            ->assertExactJson(['status' => 'ready', 'text' => 'The council approved the budget.']);
        $this->assertSame(UsageKind::LlmOutputTokens, UsageRecord::query()->where('user_id', $document->created_by)->sole()->kind);
    }

    public function test_an_ai_service_refusal_comes_back_as_a_failed_rework(): void
    {
        Http::preventStrayRequests();
        Http::fake(['http://ai-api.test/generate/rewrite' => Http::response(['detail' => 'OpenAI rejected the API key.'], 502)]);
        $document = Document::factory()->create();

        $id = $this->actingAs($document->creator)
            ->postJson(route('documents.rewrites.store', $document), ['action' => 'improve', 'text' => 'Teh council met.'])
            ->json('id');

        $this->getJson(route('documents.rewrites.show', [$document, $id]))
            ->assertExactJson(['status' => 'failed', 'error' => 'OpenAI rejected the API key.']);
    }

    public function test_a_tone_change_needs_a_listed_tone_and_some_text(): void
    {
        Queue::fake();
        $document = Document::factory()->create();

        $this->actingAs($document->creator)
            ->postJson(route('documents.rewrites.store', $document), ['action' => 'tone', 'text' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['tone', 'text' => 'Highlight some text first.']);

        $this->postJson(route('documents.rewrites.store', $document), ['action' => 'tone', 'tone' => 'sarcastic', 'text' => 'Hi'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['tone']);

        Queue::assertNothingPushed();
    }

    public function test_another_encoder_can_neither_start_nor_collect_a_rework(): void
    {
        Queue::fake();
        $document = Document::factory()->create();
        $other = User::factory()->encoder()->create();
        $id = (string) Str::uuid();
        cache()->put(RewritePassageJob::cacheKey($document, $id), ['status' => 'ready', 'text' => 'Secret'], now()->addMinute());

        $this->actingAs($other)
            ->postJson(route('documents.rewrites.store', $document), ['action' => 'improve', 'text' => 'Hi'])
            ->assertForbidden();
        $this->getJson(route('documents.rewrites.show', [$document, $id]))->assertForbidden();

        $this->actingAs($document->creator)
            ->getJson(route('documents.rewrites.show', [$document, (string) Str::uuid()]))
            ->assertNotFound();
        Queue::assertNothingPushed();
    }
}
