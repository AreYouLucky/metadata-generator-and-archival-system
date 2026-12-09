<?php

namespace App\Http\Requests\Encoder;

use App\Enums\DocumentKind;
use App\Models\Document;
use App\Models\Project;
use App\Models\Record;
use App\Services\Documents\DocumentSources;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * POST /documents: write an article or minutes from videos chosen on a
 * project page: the whole project, whole series, or single videos. Only the
 * project's processed videos count, at most DocumentSources::MAX_VIDEOS.
 */
class StoreDocumentRequest extends FormRequest
{
    /** @var Collection<int, Record>|null */
    private ?Collection $sources = null;

    public function authorize(): bool
    {
        return $this->user()?->can('create', Document::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'kind' => ['required', Rule::enum(DocumentKind::class)],
            'project_id' => ['required', 'ulid', Rule::exists('projects', 'id')->whereNull('deleted_at')],
            'whole_project' => ['sometimes', 'boolean'],
            'record_ids' => ['sometimes', 'array', 'max:500'],
            'record_ids.*' => ['ulid', 'distinct'],
            'series_ids' => ['sometimes', 'array', 'max:200'],
            'series_ids.*' => ['ulid', 'distinct'],
            'instructions' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $count = $this->sources()->count();

                if ($count === 0) {
                    $validator->errors()->add('record_ids', 'Choose at least one video that has finished processing.');
                } elseif ($count > DocumentSources::MAX_VIDEOS) {
                    $validator->errors()->add('record_ids', 'Choose at most '.DocumentSources::MAX_VIDEOS.' processed videos for one document.');
                }
            },
        ];
    }

    public function project(): Project
    {
        return Project::query()->whereKey($this->validated('project_id'))->firstOrFail();
    }

    /**
     * The processed videos chosen, in recording order.
     *
     * @return Collection<int, Record>
     */
    public function sources(): Collection
    {
        return $this->sources ??= app(DocumentSources::class)->resolve(
            $this->project(),
            $this->boolean('whole_project'),
            array_values(array_map('strval', (array) $this->input('record_ids', []))),
            array_values(array_map('strval', (array) $this->input('series_ids', []))),
        );
    }

    public function kind(): DocumentKind
    {
        return DocumentKind::from((string) $this->validated('kind'));
    }
}
