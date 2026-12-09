<?php

namespace App\Http\Requests\Encoder;

use App\Enums\DocumentStatus;
use App\Jobs\RewritePassageJob;
use App\Models\Document;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * POST /documents/{document}/rewrites: rework a highlighted passage (plain
 * text, paragraphs separated by a blank line) with the AI.
 */
class StoreDocumentRewriteRequest extends FormRequest
{
    public function authorize(): bool
    {
        $document = $this->route('document');

        return $document instanceof Document
            && $document->status === DocumentStatus::Ready
            && ($this->user()?->can('update', $document) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'action' => ['required', Rule::in(RewritePassageJob::ACTIONS)],
            'tone' => ['nullable', 'required_if:action,tone', Rule::in(RewritePassageJob::TONES)],
            'text' => ['required', 'string', 'max:6000'],
        ];
    }

    public function messages(): array
    {
        return [
            'text.required' => 'Highlight some text first.',
            'text.max' => 'Highlight a shorter passage (up to about a page).',
        ];
    }
}
