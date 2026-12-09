<?php

namespace App\Http\Requests\Encoder;

use App\Models\ProjectSeries;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * The videos filed under one series (the project page's accordion): allowed
 * to whoever may see its project.
 */
class IndexProjectSeriesRecordsRequest extends FormRequest
{
    public function authorize(): bool
    {
        $series = $this->route('series');

        // A deleted project's series resolve to no project and stay locked.
        return $series instanceof ProjectSeries
            && $series->project !== null
            && ($this->user()?->can('view', $series->project) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
