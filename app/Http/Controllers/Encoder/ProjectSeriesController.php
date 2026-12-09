<?php

namespace App\Http\Controllers\Encoder;

use App\Http\Controllers\Controller;
use App\Http\Requests\Encoder\IndexProjectSeriesRecordsRequest;
use App\Http\Requests\Encoder\StoreProjectSeriesRequest;
use App\Http\Requests\Encoder\UpdateProjectSeriesRequest;
use App\Models\Project;
use App\Models\ProjectSeries;
use App\Models\Record;
use App\Models\User;
use App\Services\Records\RecordThumbnails;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

class ProjectSeriesController extends Controller
{
    private const int RECORDS_PER_PAGE = 10;

    /**
     * Add a series (a session, day or episode run) to a project.
     */
    public function store(StoreProjectSeriesRequest $request, Project $project): JsonResponse
    {
        $series = $project->series()->create($request->validated());

        return response()->json([
            'id' => $series->id,
            'title' => $series->title,
            'date' => $series->date?->toDateString(),
            'end_date' => $series->end_date?->toDateString(),
        ], 201);
    }

    /**
     * The videos filed under a series, newest first, for the project page's
     * accordion (an encoder sees only their own records, as everywhere else).
     */
    public function records(IndexProjectSeriesRecordsRequest $request, ProjectSeries $series, RecordThumbnails $thumbnails): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $records = $series->records()
            ->select(['id', 'title', 'processing_status', 'review_status', 'thumbnail_path', 'created_at'])
            ->when(! $user->isAdmin(), fn (Builder $query) => $query->where('created_by', $user->id))
            ->latest()
            ->paginate(self::RECORDS_PER_PAGE)
            ->through(fn (Record $record): array => [
                'id' => $record->id,
                'title' => $record->title,
                'thumbnail' => $thumbnails->present($record)['url'] ?? null,
                'processing_status' => $record->processing_status->value,
                'review_status' => $record->review_status->value,
                'created_at' => $record->created_at?->toIso8601String(),
            ]);

        return response()->json($records);
    }

    /**
     * Edit a series (allowed to whoever may edit its project).
     */
    public function update(UpdateProjectSeriesRequest $request, ProjectSeries $series): JsonResponse
    {
        $series->update($request->validated());

        return response()->json(['id' => $series->id, 'title' => $series->title]);
    }
}
