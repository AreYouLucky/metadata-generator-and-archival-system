<?php

namespace Tests\Feature\Jobs;

use App\Enums\DocumentExportFormat;
use App\Jobs\BuildDocumentExportJob;
use App\Models\Document;
use App\Models\Record;
use App\Models\RecordFrame;
use App\Services\Documents\DocumentExporter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;
use ZipArchive;

class BuildDocumentExportJobTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_word_file_carries_the_text_and_the_picture(): void
    {
        $document = $this->documentWithPicture();

        BuildDocumentExportJob::dispatchSync($document, DocumentExportFormat::Docx);

        $path = Storage::disk('media')->path(DocumentExporter::path($document, DocumentExportFormat::Docx));
        $zip = new ZipArchive;
        $this->assertTrue($zip->open($path) === true);
        $xml = (string) $zip->getFromName('word/document.xml');
        $media = array_filter(array_map(fn (int $i): string => (string) $zip->getNameIndex($i), range(0, $zip->numFiles - 1)), fn (string $name): bool => str_starts_with($name, 'word/media/'));
        $zip->close();

        $this->assertStringContainsString('Council approves budget', $xml);
        $this->assertStringContainsString('The council approved the budget.', $xml);
        $this->assertStringContainsString('The governor speaks.', $xml);
        $this->assertCount(1, $media);
    }

    public function test_ampersands_and_angle_brackets_keep_the_word_file_readable(): void
    {
        Storage::fake('media');
        $document = Document::factory()->create([
            'title' => 'Q&A: <Science> & Technology',
            'body' => '<p>Department of Science &amp; Technology &lt;DOST&gt;</p>',
        ]);

        BuildDocumentExportJob::dispatchSync($document, DocumentExportFormat::Docx);

        $zip = new ZipArchive;
        $this->assertTrue($zip->open(Storage::disk('media')->path(DocumentExporter::path($document, DocumentExportFormat::Docx))) === true);
        $xml = (string) $zip->getFromName('word/document.xml');
        $zip->close();

        $parsed = new \DOMDocument;
        $this->assertTrue($parsed->loadXML($xml), 'word/document.xml must be well-formed XML.');
        $this->assertStringContainsString('Department of Science &amp; Technology &lt;DOST&gt;', $xml);
        $this->assertStringContainsString('Q&amp;A: &lt;Science&gt; &amp; Technology', $xml);
    }

    public function test_the_pdf_is_built_and_older_versions_are_removed(): void
    {
        $document = $this->documentWithPicture();
        Storage::disk('media')->put("documents/{$document->id}/exports/pdf-0123456789abcdef.pdf", 'old');

        BuildDocumentExportJob::dispatchSync($document, DocumentExportFormat::Pdf);

        $path = DocumentExporter::path($document, DocumentExportFormat::Pdf);
        $this->assertStringStartsWith('%PDF', Storage::disk('media')->get($path) ?? '');
        Storage::disk('media')->assertMissing("documents/{$document->id}/exports/pdf-0123456789abcdef.pdf");
    }

    private function documentWithPicture(): Document
    {
        Storage::fake('media');
        $record = Record::factory()->create();
        $frame = RecordFrame::factory()->for($record)->create();
        Storage::disk('media')->put($frame->path, (string) file_get_contents(base_path('tests/Fixtures/frame.jpg')));

        $document = Document::factory()->create([
            'title' => 'Council approves budget',
            'body' => '<p>The council approved the budget.</p>'
                ."<figure class=\"image\" style=\"width:50%\"><img src=\"/documents/{{id}}/frames/{$frame->id}\" alt=\"\" /><figcaption>The governor speaks.</figcaption></figure>"
                .'<blockquote><p>“We approve it.”</p></blockquote>'
                .'<figure class="table"><table><thead><tr><th>Action</th></tr></thead><tbody><tr><td>Release funds</td></tr></tbody></table></figure>',
        ]);
        $document->records()->attach($record->id, ['position' => 0]);
        $document->body = str_replace('{{id}}', $document->id, (string) $document->body);
        $document->save();

        return $document;
    }
}
