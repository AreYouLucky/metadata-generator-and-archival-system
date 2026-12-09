<?php

namespace App\Services\Documents;

use App\Enums\DocumentExportFormat;
use App\Models\Document;
use App\Models\DocumentImage;
use App\Models\RecordFrame;
use Barryvdh\DomPDF\Facade\Pdf;
use DOMDocument;
use DOMElement;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use PhpOffice\PhpWord\IOFactory;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpWord\Settings;
use PhpOffice\PhpWord\Shared\Html;

/**
 * A document as a Word (DOCX) or PDF file, with its pictures. Built in the
 * background (BuildDocumentExportJob) into the document's folder on the
 * private media disk, one file per format and version. The version is a
 * hash of the title and body, so changed text always gets a new file and an
 * unchanged document reuses the one it has.
 */
class DocumentExporter
{
    /** Widest a picture is drawn, in pixels (about the A4 text width). */
    private const int MAX_IMAGE_WIDTH = 600;

    /**
     * Which text a file holds: changes whenever the title or body does.
     */
    public static function version(Document $document): string
    {
        return substr(sha1($document->title."\0".($document->body ?? '')), 0, 16);
    }

    /**
     * The file for the given version, or for the document's current text.
     */
    public static function path(Document $document, DocumentExportFormat $format, ?string $version = null): string
    {
        $version ??= self::version($document);

        return "{$document->storageDirectory()}/exports/{$format->value}-{$version}.{$format->value}";
    }

    public static function downloadName(Document $document, DocumentExportFormat $format): string
    {
        return (Str::slug($document->title) ?: $document->kind->value).".{$format->value}";
    }

    /**
     * Write the file for the document's current version (and remove the
     * format's older versions). Returns its path on the media disk.
     */
    public function build(Document $document, DocumentExportFormat $format): string
    {
        $path = self::path($document, $format);
        $contents = match ($format) {
            DocumentExportFormat::Pdf => $this->pdf($document),
            DocumentExportFormat::Docx => $this->docx($document),
        };

        $disk = $this->disk();
        $disk->put($path, $contents);

        foreach ($disk->files("{$document->storageDirectory()}/exports") as $file) {
            if ($file !== $path && str_starts_with(basename($file), "{$format->value}-")) {
                $disk->delete($file);
            }
        }

        return $path;
    }

    private function pdf(Document $document): string
    {
        $body = $this->withPictures($document, function (DOMElement $image, string $file, ?float $percent): void {
            $mime = mime_content_type($file) ?: 'image/jpeg';
            $image->setAttribute('src', "data:{$mime};base64,".base64_encode((string) file_get_contents($file)));
        });

        $title = htmlspecialchars($document->title, ENT_QUOTES | ENT_HTML5, 'UTF-8');

        $html = <<<HTML
            <!DOCTYPE html>
            <html><head><meta charset="utf-8"><style>
            @page { margin: 2.2cm 2cm; }
            body { font-family: "DejaVu Sans", sans-serif; font-size: 10.5pt; line-height: 1.5; color: #1a2620; }
            h1 { font-size: 20pt; line-height: 1.2; margin: 0 0 14pt; }
            h2 { font-size: 14pt; margin: 16pt 0 6pt; }
            h3, h4 { font-size: 12pt; margin: 12pt 0 4pt; }
            p { margin: 0 0 8pt; text-align: justify; }
            blockquote { margin: 10pt 0 10pt 14pt; padding-left: 10pt; border-left: 3px solid #a8b8ad; font-style: italic; }
            figure { margin: 12pt 0; text-align: center; page-break-inside: avoid; }
            figure img { max-width: 100%; }
            figcaption { font-size: 9pt; color: #4b5d52; margin-top: 4pt; }
            table { width: 100%; border-collapse: collapse; margin: 8pt 0; }
            th, td { border: 1px solid #a8b8ad; padding: 4pt 6pt; text-align: left; vertical-align: top; }
            th { background: #eef3ef; }
            </style></head>
            <body><h1>{$title}</h1>{$body}</body></html>
            HTML;

        return Pdf::loadHTML($html)->setPaper('a4')->output();
    }

    private function docx(Document $document): string
    {
        $body = $this->withPictures($document, function (DOMElement $image, string $file, ?float $percent): void {
            [$width, $height] = getimagesize($file) ?: [self::MAX_IMAGE_WIDTH, (int) (self::MAX_IMAGE_WIDTH * 0.5625)];
            $drawn = min(self::MAX_IMAGE_WIDTH, $width) * ($percent !== null ? $percent / 100 : 1);
            $image->setAttribute('src', $file);
            $image->setAttribute('width', (string) (int) round($drawn));
            $image->setAttribute('height', (string) (int) round($drawn * $height / max(1, $width)));
            $image->removeAttribute('style');
        }, forWord: true);

        $word = new PhpWord;
        $word->addTitleStyle(1, ['size' => 20, 'bold' => true]);
        $word->addTitleStyle(2, ['size' => 14, 'bold' => true]);
        $word->addTitleStyle(3, ['size' => 12, 'bold' => true]);
        $word->addTitleStyle(4, ['size' => 11, 'bold' => true]);
        $word->setDefaultFontName('Calibri');
        $word->setDefaultFontSize(11);

        // PhpWord writes text into the XML as-is unless told to escape it: an
        // "&" or "<" in the document would otherwise make the file unreadable.
        $escaping = Settings::isOutputEscapingEnabled();
        Settings::setOutputEscapingEnabled(true);
        $temporary = tempnam(sys_get_temp_dir(), 'docx');

        try {
            $section = $word->addSection();
            $section->addTitle($document->title, 1);
            Html::addHtml($section, $body, false, false);

            IOFactory::createWriter($word, 'Word2007')->save($temporary);

            return (string) file_get_contents($temporary);
        } finally {
            Settings::setOutputEscapingEnabled($escaping);
            @unlink($temporary);
        }
    }

    /**
     * The body with each picture handed to `$place` (with its file on disk
     * and its width as a percentage, if resized), and pictures that can't be
     * found removed. For Word, figures become a picture paragraph and an
     * italic caption, which its HTML reader understands.
     *
     * @param  callable(DOMElement, string, ?float): void  $place
     */
    private function withPictures(Document $document, callable $place, bool $forWord = false): string
    {
        $dom = new DOMDocument('1.0', 'UTF-8');
        $dom->loadXML('<root>'.($document->body ?? '').'</root>', LIBXML_NONET);

        $frames = RecordFrame::query()
            ->whereIn('record_id', $document->records()->pluck('records.id'))
            ->pluck('path', 'id');
        $images = DocumentImage::query()->where('document_id', $document->id)->pluck('path', 'id');

        foreach (iterator_to_array($dom->getElementsByTagName('img')) as $image) {
            $picture = DocumentHtml::pictureFor($document, $image->getAttribute('src'));
            $path = match ($picture[0] ?? null) {
                'frame' => $frames[$picture[1]] ?? null,
                'image' => $images[$picture[1]] ?? null,
                default => null,
            };
            $figure = $image->parentNode instanceof DOMElement && $image->parentNode->nodeName === 'figure' ? $image->parentNode : null;

            if ($path === null || ! $this->disk()->exists($path)) {
                ($figure ?? $image)->parentNode?->removeChild($figure ?? $image);

                continue;
            }

            preg_match('/width:(\d+(?:\.\d+)?)%/', $figure?->getAttribute('style') ?? '', $match);
            $place($image, $this->disk()->path($path), isset($match[1]) ? (float) $match[1] : null);
        }

        if ($forWord) {
            $this->simplifyForWord($dom);
        }

        $html = '';

        foreach ($dom->documentElement->childNodes ?? [] as $child) {
            $html .= $dom->saveXML($child);
        }

        return $html;
    }

    /**
     * Word's HTML reader knows no figures or blockquotes: a picture figure
     * becomes its picture in a centred paragraph plus an italic caption, a
     * table figure just its table, a quotation italic paragraphs.
     */
    private function simplifyForWord(DOMDocument $dom): void
    {
        foreach (iterator_to_array($dom->getElementsByTagName('figure')) as $figure) {
            $replacement = $dom->createDocumentFragment();

            foreach (iterator_to_array($figure->childNodes) as $child) {
                if ($child instanceof DOMElement && $child->nodeName === 'img') {
                    $paragraph = $dom->createElement('p');
                    $paragraph->setAttribute('style', 'text-align: center');
                    $paragraph->appendChild($child);
                    $replacement->appendChild($paragraph);
                } elseif ($child instanceof DOMElement && $child->nodeName === 'figcaption') {
                    $paragraph = $dom->createElement('p');
                    $paragraph->setAttribute('style', 'text-align: center');
                    $emphasis = $dom->createElement('em');

                    foreach (iterator_to_array($child->childNodes) as $inner) {
                        $emphasis->appendChild($inner);
                    }

                    $paragraph->appendChild($emphasis);
                    $replacement->appendChild($paragraph);
                } else {
                    $replacement->appendChild($child);
                }
            }

            $figure->parentNode?->replaceChild($replacement, $figure);
        }

        foreach (iterator_to_array($dom->getElementsByTagName('table')) as $table) {
            $table->setAttribute('style', 'width: 100%; border: 1px #A8B8AD solid;');
        }

        foreach (iterator_to_array($dom->getElementsByTagName('blockquote')) as $quote) {
            foreach (iterator_to_array($quote->getElementsByTagName('p')) as $paragraph) {
                $emphasis = $dom->createElement('em');

                foreach (iterator_to_array($paragraph->childNodes) as $inner) {
                    $emphasis->appendChild($inner);
                }

                $paragraph->appendChild($emphasis);
            }

            $fragment = $dom->createDocumentFragment();

            foreach (iterator_to_array($quote->childNodes) as $child) {
                $fragment->appendChild($child);
            }

            $quote->parentNode?->replaceChild($fragment, $quote);
        }
    }

    private function disk(): FilesystemAdapter
    {
        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('media');

        return $disk;
    }
}
