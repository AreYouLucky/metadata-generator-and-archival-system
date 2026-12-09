<?php

namespace App\Http\Requests\Encoder;

use App\Enums\DocumentStatus;
use App\Models\Document;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * PATCH /documents/{document}: the editor's autosave (title and/or body).
 * The body is sanitised before it is stored (DocumentHtml).
 */
class UpdateDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $document = $this->route('document');

        return $document instanceof Document && ($this->user()?->can('update', $document) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:250'],
            // About 1 MB of HTML: long minutes with tables, never a pasted file.
            'body' => ['sometimes', 'nullable', 'string', 'max:1000000'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                /** @var Document $document */
                $document = $this->route('document');

                if ($document->status === DocumentStatus::Generating) {
                    $validator->errors()->add('body', 'The document is still being written.');
                }
            },
        ];
    }
}
