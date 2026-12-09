<?php

namespace App\Services\Documents;

use App\Models\Document;
use Dom\Element;
use Dom\HTMLDocument;
use Dom\Node;
use Dom\Text;
use Illuminate\Support\Str;

/**
 * A document's body: the HTML the editor shows and saves, kept to an
 * allowlist of tags, attributes and styles, and written out as well-formed
 * XHTML (so the Word export can read it as XML).
 *
 * Pictures may only point at the document's own picture routes (its source
 * videos' key frames and its uploads, both behind the document policy):
 * anything else, including outside images, is dropped. Links keep http(s)
 * and mailto addresses only.
 */
class DocumentHtml
{
    /** @var array<string, list<string>> tag => allowed attributes */
    private const array ALLOWED = [
        'p' => ['style'],
        'h2' => ['style'],
        'h3' => ['style'],
        'h4' => ['style'],
        'strong' => [],
        'b' => [],
        'em' => [],
        'i' => [],
        'u' => [],
        's' => [],
        'sub' => [],
        'sup' => [],
        'br' => [],
        'hr' => [],
        'a' => ['href'],
        'ul' => [],
        'ol' => [],
        'li' => [],
        'blockquote' => [],
        'figure' => ['class', 'style'],
        'figcaption' => [],
        'img' => ['src', 'alt', 'width', 'height', 'style'],
        'table' => [],
        'thead' => [],
        'tbody' => [],
        'tfoot' => [],
        'tr' => [],
        'th' => ['colspan', 'rowspan'],
        'td' => ['colspan', 'rowspan'],
    ];

    /** Removed with everything inside them; any other unknown tag is unwrapped. */
    private const array DROPPED = [
        'script', 'style', 'iframe', 'frame', 'object', 'embed', 'form', 'input', 'button', 'textarea',
        'select', 'option', 'svg', 'math', 'template', 'noscript', 'link', 'meta', 'base', 'head',
        'title', 'video', 'audio', 'source', 'track', 'canvas', 'picture',
    ];

    private const array RENAMED = ['h1' => 'h2', 'h5' => 'h4', 'h6' => 'h4'];

    private const array VOID = ['br', 'hr', 'img'];

    /** CKEditor's image and table classes. */
    private const array FIGURE_CLASSES = [
        'image', 'image_resized', 'image-style-side', 'image-style-align-left', 'image-style-align-right',
        'image-style-align-center', 'image-style-block-align-left', 'image-style-block-align-right', 'table',
    ];

    public function sanitize(Document $document, string $html): string
    {
        $dom = HTMLDocument::createFromString('<!DOCTYPE html><html><body>'.$html.'</body></html>', LIBXML_NOERROR);

        return $dom->body === null ? '' : trim($this->children($dom->body, $document));
    }

    /**
     * The AI's blocks (DocumentBlock in the AI service) as editor HTML.
     *
     * @param  list<array<string, mixed>>  $blocks
     * @param  list<int>  $frameIds  the source videos' frames a photo may show
     */
    public function fromBlocks(Document $document, array $blocks, array $frameIds): string
    {
        $html = '';

        foreach ($blocks as $block) {
            $text = $this->escape((string) ($block['text'] ?? ''));
            $items = array_map(fn ($item): string => '<li>'.$this->escape((string) $item).'</li>', (array) ($block['items'] ?? []));

            $html .= match ($block['type'] ?? null) {
                'heading' => "<h2>{$text}</h2>",
                'paragraph' => "<p>{$text}</p>",
                'bullets' => '<ul>'.implode('', $items).'</ul>',
                'numbered' => '<ol>'.implode('', $items).'</ol>',
                'quote' => '<blockquote><p>“'.$text.'”</p>'
                    .(filled($block['speaker'] ?? null) ? '<p>— '.$this->escape((string) $block['speaker']).'</p>' : '')
                    .'</blockquote>',
                'table' => $this->table((array) ($block['rows'] ?? [])),
                'photo' => in_array((int) ($block['frame_id'] ?? 0), $frameIds, true)
                    ? '<figure class="image"><img src="'.$this->escape(self::frameUrl($document, (int) $block['frame_id'])).'" alt="'.$text.'" />'
                        .($text !== '' ? "<figcaption>{$text}</figcaption>" : '').'</figure>'
                    : '',
                default => '',
            };
        }

        return $this->sanitize($document, $html);
    }

    /**
     * A few lines of plain text for the documents list.
     */
    public function excerpt(?string $html, int $length = 180): string
    {
        $text = html_entity_decode(strip_tags(str_replace(['</p>', '</h2>', '</h3>', '</li>', '<br />'], ' ', (string) $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return Str::limit(Str::squish($text), $length);
    }

    public static function frameUrl(Document $document, int $frameId): string
    {
        return route('documents.frames.show', ['document' => $document, 'frame' => $frameId], absolute: false);
    }

    public static function imageUrl(Document $document, int $imageId): string
    {
        return route('documents.images.show', ['document' => $document, 'image' => $imageId], absolute: false);
    }

    /**
     * Which of the document's pictures a src points at, or null for anything
     * else: ['frame' | 'image', id].
     *
     * @return array{0: 'frame'|'image', 1: int}|null
     */
    public static function pictureFor(Document $document, string $src): ?array
    {
        $path = parse_url(trim($src), PHP_URL_PATH);

        if (! is_string($path) || preg_match('#^/documents/([0-9A-Za-z]{26})/(frames|images)/(\d{1,18})$#', $path, $match) !== 1) {
            return null;
        }

        if (strtolower($match[1]) !== strtolower($document->id)) {
            return null;
        }

        return [$match[2] === 'frames' ? 'frame' : 'image', (int) $match[3]];
    }

    /**
     * @param  array<int, mixed>  $rows
     */
    private function table(array $rows): string
    {
        $rows = array_values(array_filter($rows, 'is_array'));

        if (count($rows) < 2) {
            return '';
        }

        $cells = fn (array $row, string $tag): string => '<tr>'.implode('', array_map(
            fn ($cell): string => "<{$tag}>".$this->escape((string) $cell)."</{$tag}>",
            $row,
        )).'</tr>';

        return '<figure class="table"><table><thead>'.$cells($rows[0], 'th').'</thead><tbody>'
            .implode('', array_map(fn (array $row): string => $cells($row, 'td'), array_slice($rows, 1)))
            .'</tbody></table></figure>';
    }

    private function children(Node $node, Document $document): string
    {
        $html = '';

        foreach ($node->childNodes as $child) {
            $html .= $this->node($child, $document);
        }

        return $html;
    }

    private function node(Node $node, Document $document): string
    {
        if ($node instanceof Text) {
            return $this->escape($node->data);
        }

        if (! $node instanceof Element) {
            return '';
        }

        $tag = strtolower($node->localName);
        $tag = self::RENAMED[$tag] ?? $tag;

        if (in_array($tag, self::DROPPED, true)) {
            return '';
        }

        if (! array_key_exists($tag, self::ALLOWED)) {
            return $this->children($node, $document);
        }

        $attributes = $this->attributes($node, $tag, $document);

        if ($tag === 'img' && ! isset($attributes['src'])) {
            return '';
        }

        $open = '<'.$tag;

        foreach ($attributes as $name => $value) {
            $open .= ' '.$name.'="'.$this->escape($value).'"';
        }

        if (in_array($tag, self::VOID, true)) {
            return $open.' />';
        }

        return $open.'>'.$this->children($node, $document).'</'.$tag.'>';
    }

    /**
     * @return array<string, string>
     */
    private function attributes(Element $node, string $tag, Document $document): array
    {
        $kept = [];

        foreach (self::ALLOWED[$tag] as $name) {
            $value = $node->getAttribute($name);

            if ($value === null || trim($value) === '') {
                continue;
            }

            $value = trim($value);
            $clean = match ($name) {
                'href' => preg_match('#^(https?://|mailto:)#i', $value) === 1 ? $value : null,
                'src' => self::pictureFor($document, $value) !== null ? (string) parse_url($value, PHP_URL_PATH) : null,
                'alt' => Str::limit(Str::squish($value), 500, ''),
                'width', 'height' => preg_match('/^\d{1,4}$/', $value) === 1 ? $value : null,
                'colspan', 'rowspan' => preg_match('/^[1-9]\d?$/', $value) === 1 ? $value : null,
                'class' => $this->classes($value),
                'style' => $this->style($value, $tag),
            };

            if ($clean !== null && $clean !== '') {
                $kept[$name] = $clean;
            }
        }

        return $kept;
    }

    private function classes(string $value): ?string
    {
        $classes = array_values(array_intersect(preg_split('/\s+/', $value) ?: [], self::FIGURE_CLASSES));

        return $classes === [] ? null : implode(' ', $classes);
    }

    /**
     * Only an image's width (as CKEditor's resize sets it) and text alignment.
     */
    private function style(string $value, string $tag): ?string
    {
        if (in_array($tag, ['figure', 'img'], true)) {
            return preg_match('/(?:^|;)\s*width\s*:\s*(\d{1,4}(?:\.\d{1,2})?)(%|px)\s*(?:;|$)/i', $value, $match) === 1
                ? "width:{$match[1]}{$match[2]}"
                : null;
        }

        return preg_match('/(?:^|;)\s*text-align\s*:\s*(left|right|center|justify)\s*(?:;|$)/i', $value, $match) === 1
            ? 'text-align:'.strtolower($match[1])
            : null;
    }

    private function escape(string $text): string
    {
        return htmlspecialchars($text, ENT_XML1 | ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
