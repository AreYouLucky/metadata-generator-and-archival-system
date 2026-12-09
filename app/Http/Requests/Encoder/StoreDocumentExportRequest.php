<?php

namespace App\Http\Requests\Encoder;

use App\Enums\DocumentExportFormat;
use App\Enums\DocumentStatus;
use App\Models\Document;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * POST /documents/{document}/exports/{format}: start building a DOCX or PDF
 * of the document as it is now. The route's {format} is validated like any input.
 */
class StoreDocumentExportRequest extends FormRequest
{
    public function authorize(): bool
    {
        $document = $this->route('document');

        return $document instanceof Document
            && $document->status === DocumentStatus::Ready
            && ($this->user()?->can('view', $document) ?? false);
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['format' => $this->route('format')]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'format' => ['required', Rule::enum(DocumentExportFormat::class)],
        ];
    }

    public function exportFormat(): DocumentExportFormat
    {
        return DocumentExportFormat::from((string) $this->validated('format'));
    }
}
