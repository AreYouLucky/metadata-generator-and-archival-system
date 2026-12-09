<?php

namespace Tests\Feature\Encoder;

use App\Enums\DocumentExportFormat;
use App\Enums\DocumentKind;
use App\Enums\DocumentStatus;
use App\Enums\ProcessingStatus;
use App\Jobs\BuildDocumentExportJob;
use App\Jobs\GenerateDocumentJob;
use App\Models\Document;
use App\Models\Project;
use App\Models\ProjectSeries;
use App\Models\Record;
use App\Models\RecordFrame;
use App\Models\User;
use App\Services\Documents\DocumentExporter;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DocumentControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_encoder_writes_an_article_from_ticked_videos_and_series_including_other_encoders_processed_ones(): void
    {
        Queue::fake();
        $encoder = User::factory()->encoder()->create();
        $project = Project::factory()->create();
        $series = ProjectSeries::factory()->for($project)->create();
        $own = $this->processed(Record::factory()->for($encoder, 'creator')->for($project), '2026-07-10');
        $othersInSeries = $this->processed(Record::factory()->for($project)->for($series), '2026-07-11');
        $stillProcessing = Record::factory()->for($project)->for($series)->create(['processing_status' => ProcessingStatus::Processing]);
        $otherProject = $this->processed(Record::factory(), '2026-07-09');

        $this->actingAs($encoder)
            ->postJson(route('documents.store'), [
                'kind' => 'article',
                'project_id' => $project->id,
                'record_ids' => [$own->id, $otherProject->id],
                'series_ids' => [$series->id],
                'instructions' => 'Focus on the budget.',
            ])
            ->assertCreated()
            ->assertJsonPath('url', route('documents.index'));

        $document = Document::query()->sole();
        $this->assertSame(DocumentKind::Article, $document->kind);
        $this->assertSame(DocumentStatus::Generating, $document->status);
        $this->assertSame($encoder->id, $document->created_by);
        $this->assertSame('Focus on the budget.', $document->instructions);
        $this->assertSame([$own->id, $othersInSeries->id], $document->records()->pluck('records.id')->all());
        $this->assertNotContains($stillProcessing->id, $document->records()->pluck('records.id'));
        Queue::assertPushed(GenerateDocumentJob::class, fn (GenerateDocumentJob $job): bool => $job->document->is($document));
    }

    public function test_choosing_the_whole_project_takes_all_its_processed_videos(): void
    {
        Queue::fake();
        $project = Project::factory()->create();
        $first = $this->processed(Record::factory()->for($project), '2026-07-10');
        $second = $this->processed(Record::factory()->for($project), '2026-07-11');
        Record::factory()->for($project)->create();

        $this->actingAs(User::factory()->encoder()->create())
            ->postJson(route('documents.store'), ['kind' => 'minutes', 'project_id' => $project->id, 'whole_project' => true])
            ->assertCreated();

        $this->assertSame([$first->id, $second->id], Document::query()->sole()->records()->pluck('records.id')->all());
    }

    public function test_a_choice_with_no_processed_video_or_too_many_is_refused(): void
    {
        Queue::fake();
        $encoder = User::factory()->encoder()->create();
        $project = Project::factory()->create();
        $unprocessed = Record::factory()->for($encoder, 'creator')->for($project)->create();

        $this->actingAs($encoder)
            ->postJson(route('documents.store'), ['kind' => 'article', 'project_id' => $project->id, 'record_ids' => [$unprocessed->id]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['record_ids' => 'Choose at least one video that has finished processing.']);

        Record::factory()->count(21)->for($project)->create(['processing_status' => ProcessingStatus::Ready]);

        $this->postJson(route('documents.store'), ['kind' => 'article', 'project_id' => $project->id, 'whole_project' => true])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['record_ids' => 'Choose at most 20 processed videos for one document.']);

        $this->postJson(route('documents.store'), ['kind' => 'essay', 'project_id' => $project->id, 'whole_project' => true])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['kind']);

        $this->assertDatabaseCount('documents', 0);
        Queue::assertNothingPushed();
    }

    public function test_viewers_cannot_write_documents(): void
    {
        $project = Project::factory()->create();
        $record = $this->processed(Record::factory()->for($project), '2026-07-10');

        $this->actingAs(User::factory()->create())
            ->postJson(route('documents.store'), ['kind' => 'article', 'project_id' => $project->id, 'record_ids' => [$record->id]])
            ->assertForbidden();
    }

    public function test_the_list_shows_an_encoders_own_documents_and_an_admin_sees_all(): void
    {
        $encoder = User::factory()->encoder()->create();
        $own = Document::factory()->for($encoder, 'creator')->create(['body' => '<h2>Budget</h2><p>The council approved it.</p>']);
        Document::factory()->create();

        $this->actingAs($encoder)
            ->get(route('documents.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('encoder/documents/index-page/index')
                ->has('documents.data', 1)
                ->where('documents.data.0.id', $own->id)
                ->where('documents.data.0.excerpt', 'Budget The council approved it.')
                ->where('documents.data.0.author', null));

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('documents.index'))
            ->assertInertia(fn (Assert $page) => $page->has('documents.data', 2));
    }

    public function test_another_encoder_cannot_open_edit_or_delete_a_document_but_an_admin_can_open_it(): void
    {
        $document = Document::factory()->create();
        $other = User::factory()->encoder()->create();

        $this->actingAs($other)->get(route('documents.show', $document))->assertForbidden();
        $this->actingAs($other)->patchJson(route('documents.update', $document), ['title' => 'Mine now'])->assertForbidden();
        $this->actingAs($other)->deleteJson(route('documents.destroy', $document))->assertForbidden();

        $this->actingAs(User::factory()->admin()->create())
            ->get(route('documents.show', $document))
            ->assertInertia(fn (Assert $page) => $page
                ->component('encoder/documents/show-page/show')
                ->where('document.id', $document->id));
        $this->assertSame($document->title, $document->fresh()?->title);
    }

    public function test_the_editor_offers_the_source_videos_key_frames_and_the_uploads(): void
    {
        $document = Document::factory()->create();
        $record = $this->processed(Record::factory(), '2026-07-10');
        $document->records()->attach($record->id, ['position' => 0]);
        $frame = RecordFrame::factory()->for($record)->create(['description' => 'The governor speaks']);
        RecordFrame::factory()->create();

        $this->actingAs($document->creator)
            ->get(route('documents.show', $document))
            ->assertInertia(fn (Assert $page) => $page
                ->where('sources.0.id', $record->id)
                ->has('sources.0.frames', 1)
                ->where('sources.0.frames.0.url', "/documents/{$document->id}/frames/{$frame->id}")
                ->has('uploads', 0));
    }

    public function test_autosave_keeps_only_safe_html_and_the_documents_own_pictures(): void
    {
        $document = Document::factory()->create();
        $own = "/documents/{$document->id}/frames/12";

        $this->actingAs($document->creator)
            ->patchJson(route('documents.update', $document), [
                'title' => 'Council approves budget',
                'body' => '<h1 onclick="steal()">Head</h1><script>alert(1)</script>'
                    .'<p style="text-align:center;color:red">Hi <a href="javascript:alert(1)">bad</a> <a href="https://pia.gov.ph">good</a></p>'
                    .'<figure class="image image-style-side evil" style="width:50%"><img src="https://evil.test/pixel.gif"></figure>'
                    .'<figure class="image"><img src="http://localhost'.$own.'" alt="Governor" onerror="x()"><figcaption>Governor</figcaption></figure>'
                    .'<iframe src="https://evil.test"></iframe><div><span>Plain</span></div>',
            ])
            ->assertOk();

        $document->refresh();
        $this->assertSame('Council approves budget', $document->title);
        $this->assertSame(
            '<h2>Head</h2><p style="text-align:center">Hi <a>bad</a> <a href="https://pia.gov.ph">good</a></p>'
            .'<figure class="image image-style-side" style="width:50%"></figure>'
            .'<figure class="image"><img src="'.$own.'" alt="Governor" /><figcaption>Governor</figcaption></figure>Plain',
            $document->body,
        );
    }

    public function test_a_document_still_being_written_cannot_be_saved(): void
    {
        $document = Document::factory()->generating()->create();

        $this->actingAs($document->creator)
            ->patchJson(route('documents.update', $document), ['body' => '<p>Early</p>'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['body' => 'The document is still being written.']);
    }

    public function test_a_key_frame_is_served_only_when_it_belongs_to_a_source_video(): void
    {
        Storage::fake('media');
        $document = Document::factory()->create();
        $record = $this->processed(Record::factory(), '2026-07-10');
        $document->records()->attach($record->id, ['position' => 0]);
        $frame = RecordFrame::factory()->for($record)->create();
        $foreign = RecordFrame::factory()->create();
        Storage::disk('media')->put($frame->path, 'jpeg');
        Storage::disk('media')->put($foreign->path, 'jpeg');

        $this->actingAs($document->creator)
            ->get(route('documents.frames.show', [$document, $frame->id]))
            ->assertOk()
            ->assertHeader('Content-Type', 'image/jpeg');

        $this->get(route('documents.frames.show', [$document, $foreign->id]))->assertNotFound();

        $this->actingAs(User::factory()->encoder()->create())
            ->get(route('documents.frames.show', [$document, $frame->id]))
            ->assertForbidden();
    }

    public function test_an_uploaded_photo_is_stored_privately_under_a_generated_name_and_served_behind_the_policy(): void
    {
        Storage::fake('media');
        $document = Document::factory()->create();

        $response = $this->actingAs($document->creator)
            ->post(route('documents.images.store', $document), ['upload' => UploadedFile::fake()->createWithContent('../../evil name.jpg', (string) file_get_contents(base_path('tests/Fixtures/frame.jpg')))], ['Accept' => 'application/json'])
            ->assertCreated();

        $image = $document->images()->sole();
        $this->assertMatchesRegularExpression("#^documents/{$document->id}/images/[A-Za-z0-9]{40}\\.jpg$#", $image->path);
        Storage::disk('media')->assertExists($image->path);
        $response->assertJsonPath('url', "/documents/{$document->id}/images/{$image->id}");

        $this->get(route('documents.images.show', [$document, $image]))->assertOk();
        $this->actingAs(User::factory()->encoder()->create())
            ->get(route('documents.images.show', [$document, $image]))
            ->assertForbidden();
    }

    public function test_only_jpeg_and_png_photos_are_accepted(): void
    {
        Storage::fake('media');
        $document = Document::factory()->create();

        $this->actingAs($document->creator)
            ->post(route('documents.images.store', $document), ['upload' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf')], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['upload']);

        $this->assertDatabaseCount('document_images', 0);
    }

    public function test_a_download_is_built_in_the_background_then_served_for_the_text_it_was_made_from(): void
    {
        Storage::fake('media');
        Queue::fake();
        $document = Document::factory()->create(['body' => '<p>The council approved the budget.</p>']);
        $version = DocumentExporter::version($document);

        $this->actingAs($document->creator)
            ->postJson(route('documents.exports.store', [$document, 'pdf']))
            ->assertAccepted()
            ->assertJson(['status' => 'pending', 'download_url' => null]);
        Queue::assertPushed(BuildDocumentExportJob::class, 1);

        (new BuildDocumentExportJob($document, DocumentExportFormat::Pdf))->handle(app(DocumentExporter::class));

        $this->getJson(route('documents.exports.show', [$document, 'pdf']))
            ->assertOk()
            ->assertJsonPath('status', 'ready')
            ->assertJsonPath('download_url', route('documents.exports.download', [$document, 'pdf', 'version' => $version]));

        // Edited after "ready": the link still downloads the file it named.
        $document->update(['body' => '<p>The council approved the amended budget.</p>']);

        $this->get(route('documents.exports.download', [$document, 'pdf', 'version' => $version]))
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf')
            ->assertDownload(Str::slug($document->title).'.pdf');
        $this->get(route('documents.exports.download', [$document, 'pdf', 'version' => 'not-a-version']))->assertInvalid(['version']);
        $this->getJson(route('documents.exports.show', [$document, 'odt']))->assertUnprocessable();
    }

    public function test_an_edit_while_waiting_gets_its_own_build_instead_of_waiting_forever(): void
    {
        Storage::fake('media');
        Queue::fake();
        $document = Document::factory()->create(['body' => '<p>First draft.</p>']);

        $this->actingAs($document->creator)->postJson(route('documents.exports.store', [$document, 'docx']))->assertAccepted();
        $document->update(['body' => '<p>Second draft, saved while waiting.</p>']);

        $this->getJson(route('documents.exports.show', [$document, 'docx']))
            ->assertAccepted()
            ->assertJsonPath('status', 'pending');

        Queue::assertPushed(BuildDocumentExportJob::class, 2);
        Queue::assertPushed(BuildDocumentExportJob::class, fn (BuildDocumentExportJob $job): bool => $job->uniqueId() === DocumentExporter::path($document, DocumentExportFormat::Docx));
    }

    public function test_deleting_a_document_removes_its_files_but_not_its_videos(): void
    {
        Storage::fake('media');
        $document = Document::factory()->create();
        $record = $this->processed(Record::factory(), '2026-07-10');
        $document->records()->attach($record->id, ['position' => 0]);
        Storage::disk('media')->put("documents/{$document->id}/images/a.jpg", 'jpeg');

        $this->actingAs($document->creator)->deleteJson(route('documents.destroy', $document))->assertOk();

        $this->assertModelMissing($document);
        $this->assertModelExists($record);
        Storage::disk('media')->assertMissing("documents/{$document->id}/images/a.jpg");
    }

    public function test_a_failed_document_can_be_written_again(): void
    {
        Queue::fake();
        $document = Document::factory()->create(['body' => null]);
        $document->forceFill(['status' => DocumentStatus::Failed, 'error' => 'OpenAI rejected the API key.'])->save();

        $this->actingAs($document->creator)->postJson(route('documents.retry', $document))->assertAccepted();

        $this->assertSame(DocumentStatus::Generating, $document->fresh()?->status);
        $this->assertNull($document->fresh()?->error);
        Queue::assertPushed(GenerateDocumentJob::class);

        $this->postJson(route('documents.retry', $document))->assertConflict();
    }

    /**
     * @param  Factory<Record>  $factory
     */
    private function processed(Factory $factory, string $recorded): Record
    {
        return $factory->create(['processing_status' => ProcessingStatus::Ready, 'date_recorded' => $recorded]);
    }
}
