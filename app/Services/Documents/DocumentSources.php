<?php

namespace App\Services\Documents;

use App\Enums\ProcessingStatus;
use App\Models\Project;
use App\Models\Record;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

/**
 * Which videos a document is written from: what the person ticked on the
 * project page (the whole project, whole series, single videos), narrowed to
 * that project's processed videos. Whoever uploaded them (owner's decision,
 * RecordPolicy::preview).
 */
class DocumentSources
{
    /**
     * One AI call reads them all, so the brief has to stay readable.
     */
    public const int MAX_VIDEOS = 20;

    /**
     * The chosen videos in recording order, at most MAX_VIDEOS + 1 (one more
     * than allowed, so the caller can tell the person there were too many).
     *
     * @param  list<string>  $recordIds
     * @param  list<string>  $seriesIds
     * @return Collection<int, Record>
     */
    public function resolve(Project $project, bool $wholeProject, array $recordIds, array $seriesIds): Collection
    {
        if (! $wholeProject && $recordIds === [] && $seriesIds === []) {
            return new Collection;
        }

        return Record::query()
            ->select(['id', 'title'])
            ->where('project_id', $project->id)
            ->where('processing_status', ProcessingStatus::Ready)
            ->when(! $wholeProject, fn (Builder $query) => $query->where(fn (Builder $query) => $query
                ->whereIn('id', $recordIds)
                ->orWhereIn('project_series_id', $seriesIds)))
            ->orderBy('date_recorded')
            ->orderBy('created_at')
            ->limit(self::MAX_VIDEOS + 1)
            ->get();
    }
}
