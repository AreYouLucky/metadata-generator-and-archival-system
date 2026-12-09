<?php

namespace Tests\Feature\Jobs;

use App\Enums\DocumentStatus;
use App\Enums\Preset;
use App\Enums\ProcessingStatus;
use App\Enums\UsageKind;
use App\Jobs\GenerateDocumentJob;
use App\Models\Document;
use App\Models\Project;
use App\Models\Record;
use App\Models\RecordFrame;
use App\Models\RecordSegment;
use App\Models\RecordSpeaker;
use App\Models\RecordTranscript;
use App\Models\UsageRecord;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GenerateDocumentJobTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_videos_existing_metadata_and_transcript_are_sent_and_the_answer_becomes_the_body(): void
    {
        Http::preventStrayRequests();
        [$document, $record, $frame] = $this->documentFromOneVideo();
        $otherFrame = RecordFrame::factory()->create(['description' => 'Somewhere else']);
        Http::fake(['http://ai-api.test/generate/document' => Http::response([
            'model' => 'gpt-6.2-sol',
            'title' => 'Council approves 2027 budget',
            'blocks' => [
                ['type' => 'paragraph', 'text' => 'The council approved the budget <today>.', 'items' => [], 'rows' => [], 'speaker' => null, 'frame_id' => null],
                ['type' => 'photo', 'text' => 'The governor speaks.', 'items' => [], 'rows' => [], 'speaker' => null, 'frame_id' => $frame->id],
                ['type' => 'photo', 'text' => 'Not offered.', 'items' => [], 'rows' => [], 'speaker' => null, 'frame_id' => $otherFrame->id],
                ['type' => 'quote', 'text' => 'We approve it.', 'items' => [], 'rows' => [], 'speaker' => 'Gov. Maria Santos', 'frame_id' => null],
                ['type' => 'table', 'text' => '', 'items' => [], 'rows' => [['Action', 'Responsible'], ['Release funds', 'Treasurer']], 'speaker' => null, 'frame_id' => null],
            ],
            'usage' => [
                ['kind' => 'llm_input_tokens', 'quantity' => 9000, 'estimated_cost' => 0.02, 'model' => 'gpt-6.2-sol'],
                ['kind' => 'llm_output_tokens', 'quantity' => 1500, 'estimated_cost' => 0.03, 'model' => 'gpt-6.2-sol'],
            ],
        ])]);

        GenerateDocumentJob::dispatchSync($document);

        Http::assertSent(function (Request $request) use ($document, $record, $frame): bool {
            $video = $request['videos'][0];

            // Numbers come back from JSON as ints or floats, hence `==` for the nested arrays.

            return $request['document_id'] === $document->id
                && $request['kind'] === 'article'
                && $request['instructions'] === 'Keep it short.'
                && $request['project']['title'] === 'Provincial Development Council'
                && $video['record_id'] === $record->id
                && $video['summary'] === 'The council approves the budget.'
                && $video['speakers'] === ['Gov. Maria Santos']
                && $video['quotes'][0] == ['start' => 12.0, 'speaker' => 'Gov. Maria Santos', 'text' => 'We approve it.']
                && $video['chapters'][0] == ['start' => 0.0, 'title' => 'Opening']
                && $video['frames'] == [['id' => $frame->id, 'time_sec' => 5.0, 'description' => 'The governor at the podium']]
                && $video['transcript'] == [
                    ['start' => 0.0, 'speaker' => 'Gov. Maria Santos', 'text' => 'Good morning.'],
                    ['start' => 3.0, 'speaker' => 'S2', 'text' => 'Thank you.'],
                ];
        });

        $document->refresh();
        $this->assertSame(DocumentStatus::Ready, $document->status);
        $this->assertSame('Council approves 2027 budget', $document->title);
        $this->assertSame('gpt-6.2-sol', $document->model);
        $this->assertSame(
            '<p>The council approved the budget &lt;today&gt;.</p>'
            ."<figure class=\"image\"><img src=\"/documents/{$document->id}/frames/{$frame->id}\" alt=\"The governor speaks.\" /><figcaption>The governor speaks.</figcaption></figure>"
            .'<blockquote><p>“We approve it.”</p><p>— Gov. Maria Santos</p></blockquote>'
            .'<figure class="table"><table><thead><tr><th>Action</th><th>Responsible</th></tr></thead><tbody><tr><td>Release funds</td><td>Treasurer</td></tr></tbody></table></figure>',
            $document->body,
        );
        $this->assertSame(
            [[UsageKind::LlmInputTokens, 9000.0], [UsageKind::LlmOutputTokens, 1500.0]],
            UsageRecord::query()->where('user_id', $document->created_by)->orderBy('id')->get()
                ->map(fn (UsageRecord $usage): array => [$usage->kind, $usage->quantity])->all(),
        );
    }

    public function test_an_ai_service_refusal_marks_the_document_failed_with_its_reason(): void
    {
        Http::preventStrayRequests();
        [$document] = $this->documentFromOneVideo();
        Http::fake(['http://ai-api.test/generate/document' => Http::response(['detail' => 'OpenAI rejected the API key.'], 502)]);

        GenerateDocumentJob::dispatchSync($document);

        $document->refresh();
        $this->assertSame(DocumentStatus::Failed, $document->status);
        $this->assertSame('OpenAI rejected the API key.', $document->error);
        $this->assertNull($document->body);
    }

    /**
     * @return array{0: Document, 1: Record, 2: RecordFrame}
     */
    private function documentFromOneVideo(): array
    {
        $project = Project::factory()->create(['title' => 'Provincial Development Council']);
        $record = Record::factory()->for($project)->create(['processing_status' => ProcessingStatus::Ready]);
        $record->metadata()->create([
            'preset' => Preset::Youtube,
            'model' => 'gpt-6.2-sol',
            'is_active' => true,
            'payload' => [
                'summary' => 'The council approves the budget.',
                'keywords' => ['budget'],
                'chapters' => [['start' => 0, 'title' => 'Opening']],
                'quotes' => [['start' => 12, 'end' => 14, 'speaker' => 'Gov. Maria Santos', 'text' => 'We approve it.']],
            ],
        ]);
        $governor = RecordSpeaker::factory()->for($record)->create(['label' => 'S1', 'display_name' => 'Gov. Maria Santos']);
        $unnamed = RecordSpeaker::factory()->for($record)->create(['label' => 'S2']);
        $transcript = RecordTranscript::factory()->for($record)->create();
        RecordSegment::factory()->for($transcript, 'transcript')->create(['position' => 1, 'start' => 0, 'end' => 3, 'text' => 'Good morning.', 'record_speaker_id' => $governor->id]);
        RecordSegment::factory()->for($transcript, 'transcript')->create(['position' => 2, 'start' => 3, 'end' => 5, 'text' => 'Thank you.', 'record_speaker_id' => $unnamed->id]);
        $frame = RecordFrame::factory()->for($record)->create(['time_sec' => 5, 'description' => 'The governor at the podium']);
        RecordFrame::factory()->for($record)->create(['time_sec' => 9, 'description' => null]);

        $document = Document::factory()->generating()->for($project)->create();
        $document->forceFill(['instructions' => 'Keep it short.'])->save();
        $document->records()->attach($record->id, ['position' => 0]);

        return [$document, $record, $frame];
    }
}
