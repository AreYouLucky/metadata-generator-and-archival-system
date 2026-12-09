<?php

namespace App\Http\Requests\Encoder;

use App\Models\Document;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * GET /documents/{document}/frames/{frame}: a key frame of one of the
 * document's source videos, for whoever may see the document.
 */
class ShowDocumentFrameRequest extends FormRequest
{
    public function authorize(): bool
    {
        $document = $this->route('document');

        return $document instanceof Document && ($this->user()?->can('view', $document) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['frame' => $this->route('frame')]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'frame' => ['required', 'integer', 'min:1'],
        ];
    }

    public function frameId(): int
    {
        return (int) $this->validated('frame');
    }
}
