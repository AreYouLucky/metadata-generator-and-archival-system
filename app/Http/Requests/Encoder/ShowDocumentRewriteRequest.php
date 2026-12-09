<?php

namespace App\Http\Requests\Encoder;

use App\Models\Document;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * GET /documents/{document}/rewrites/{rewrite}: whether a rework is ready.
 * The route's {rewrite} id is validated like any input.
 */
class ShowDocumentRewriteRequest extends FormRequest
{
    public function authorize(): bool
    {
        $document = $this->route('document');

        return $document instanceof Document && ($this->user()?->can('update', $document) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['rewrite' => $this->route('rewrite')]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'rewrite' => ['required', 'uuid'],
        ];
    }

    public function rewriteId(): string
    {
        return (string) $this->validated('rewrite');
    }
}
