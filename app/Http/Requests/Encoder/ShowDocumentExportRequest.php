<?php

namespace App\Http\Requests\Encoder;

use App\Enums\DocumentExportFormat;
use App\Enums\DocumentStatus;
use App\Models\Document;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * GET /documents/{document}/exports/{format}[/download]: the build status,
 * or the finished file. The route's {format} is validated like any input.
 */
class ShowDocumentExportRequest extends FormRequest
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
            // The download link names the version it was made for (DocumentExporter::version).
            'version' => ['nullable', 'string', 'regex:/^[0-9a-f]{16}$/'],
        ];
    }

    public function exportVersion(): ?string
    {
        $version = $this->validated('version');

        return is_string($version) ? $version : null;
    }

    public function exportFormat(): DocumentExportFormat
    {
        return DocumentExportFormat::from((string) $this->validated('format'));
    }
}
