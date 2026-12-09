<?php

namespace App\Http\Requests\Encoder;

use App\Enums\DocumentKind;
use App\Models\Document;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * GET /documents: the generated articles and minutes (an encoder's own, or
 * all of them for an admin), searchable by title and filterable by kind.
 */
class IndexDocumentsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', Document::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'kind' => ['nullable', Rule::enum(DocumentKind::class)],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
