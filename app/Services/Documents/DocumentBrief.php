<?php

namespace App\Services\Documents;

use App\Models\Document;
use App\Models\Project;
use App\Models\Record;
use App\Models\RecordFrame;
use App\Models\RecordSegment;
use App\Models\RecordSpeaker;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * What the AI service gets to write a document: for each source video, what
 * the archive already has (the active metadata's summary, chapters, quotes
 * and keywords, confirmed subjects, named speakers, analysed key frames and
 * the transcript). Nothing is sent to be transcribed or analysed again, and
 * the service decides whether the transcripts fit its token budget.
 */
class DocumentBrief
{
    private const int MAX_FRAMES = 60;

    /**
     * @return array<string, mixed>
     */
    public function payload(Document $document): array
    {
        $records = $document->records()
            ->with([
                'projectSeries:id,title,date',
                'activeMetadata:id,record_id,payload',
                'speakers:id,record_id,label,display_name',
                'subjects' => fn ($query) => $query->where('is_confirmed', true)->select(['id', 'record_id', 'subject']),
                // Loaded for all videos at once rather than per video (frames and transcript lines).
                'frames' => fn ($query) => $query->whereNotNull('description')->orderBy('time_sec')->select(['id', 'record_id', 'time_sec', 'description']),
                'originalTranscript:id,record_id,is_original',
                'originalTranscript.segments' => fn ($query) => $query->orderBy('position')->select(['id', 'record_transcript_id', 'position', 'start', 'text', 'record_speaker_id']),
            ])
            ->get(['records.id', 'records.title', 'records.date_recorded', 'records.project_series_id', 'records.location']);

        return [
            'document_id' => $document->id,
            'kind' => $document->kind->value,
            'project' => $this->event($document->project),
            'videos' => $records->map(fn (Record $record): array => $this->video($record))->values()->all(),
            'instructions' => $document->instructions,
        ];
    }

    /**
     * @return array{title: string, date: string|null, end_date: string|null, location: string|null}|null
     */
    private function event(?Project $project): ?array
    {
        if ($project === null) {
            return null;
        }

        $project->loadMissing(['barangay:id,name', 'city:id,name', 'province:id,name', 'region:id,name']);

        return [
            'title' => Str::limit($project->title, 250, ''),
            'date' => $project->date?->toDateString(),
            'end_date' => $project->end_date?->toDateString(),
            'location' => Str::limit((string) ($project->location ?: $project->placeLabel()), 250, '') ?: null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function video(Record $record): array
    {
        /** @var array<string, mixed> $metadata */
        $metadata = $record->activeMetadata->payload ?? [];
        $speakers = $record->speakers->keyBy('id');

        return [
            'record_id' => $record->id,
            'title' => Str::limit($record->title, 250, ''),
            'date' => ($record->date_recorded ?? $record->projectSeries?->date)?->toDateString(),
            'series' => $record->projectSeries ? Str::limit($record->projectSeries->title, 250, '') : null,
            'location' => $record->location ? Str::limit($record->location, 250, '') : null,
            'speakers' => $record->speakers
                ->map(fn (RecordSpeaker $speaker): ?string => $speaker->display_name)
                ->filter()
                ->map(fn (string $name): string => Str::limit($name, 120, ''))
                ->values()
                ->all(),
            'summary' => Str::limit((string) ($metadata['summary'] ?? ''), 10000, ''),
            'keywords' => $this->strings($metadata['keywords'] ?? [], 50, 100),
            'subjects' => $record->subjects->pluck('subject')->map(fn (string $subject): string => Str::limit($subject, 100, ''))->take(50)->values()->all(),
            'chapters' => collect(is_array($metadata['chapters'] ?? null) ? $metadata['chapters'] : [])
                ->filter(fn ($chapter): bool => is_array($chapter) && isset($chapter['start'], $chapter['title']))
                ->map(fn (array $chapter): array => ['start' => max(0, (float) $chapter['start']), 'title' => Str::limit((string) $chapter['title'], 250, '')])
                ->take(200)
                ->values()
                ->all(),
            'quotes' => collect(is_array($metadata['quotes'] ?? null) ? $metadata['quotes'] : [])
                ->filter(fn ($quote): bool => is_array($quote) && isset($quote['start'], $quote['text']))
                ->map(fn (array $quote): array => [
                    'start' => max(0, (float) $quote['start']),
                    'speaker' => isset($quote['speaker']) && is_string($quote['speaker']) ? Str::limit($quote['speaker'], 120, '') : null,
                    'text' => Str::limit((string) $quote['text'], 1000, ''),
                ])
                ->take(20)
                ->values()
                ->all(),
            'frames' => $this->frames($record),
            'transcript' => $this->transcript($record, $speakers),
        ];
    }

    /**
     * Analysed frames (the ones with a description), spread over the video.
     *
     * @return list<array{id: int, time_sec: float, description: string}>
     */
    private function frames(Record $record): array
    {
        $frames = $record->frames;

        if ($frames->count() > self::MAX_FRAMES) {
            $step = $frames->count() / self::MAX_FRAMES;
            $frames = collect(range(0, self::MAX_FRAMES - 1))->map(fn (int $index) => $frames[(int) floor($index * $step)]);
        }

        return array_values($frames
            ->map(fn (RecordFrame $frame): array => [
                'id' => $frame->id,
                'time_sec' => $frame->time_sec,
                'description' => Str::limit((string) $frame->description, 2000, ''),
            ])
            ->all());
    }

    /**
     * The original transcript's lines, each with its speaker's name (or label).
     *
     * @param  Collection<int, RecordSpeaker>  $speakers
     * @return list<array{start: float, speaker: string|null, text: string}>
     */
    private function transcript(Record $record, Collection $speakers): array
    {
        $transcript = $record->originalTranscript;

        if ($transcript === null) {
            return [];
        }

        return array_values($transcript->segments
            ->filter(fn (RecordSegment $segment): bool => trim($segment->text) !== '')
            ->map(function (RecordSegment $segment) use ($speakers): array {
                $speaker = $segment->record_speaker_id !== null ? $speakers->get($segment->record_speaker_id) : null;

                return [
                    'start' => $segment->start,
                    'speaker' => $speaker ? Str::limit($speaker->display_name ?: $speaker->label, 120, '') : null,
                    'text' => $segment->text,
                ];
            })
            ->take(20000)
            ->all());
    }

    /**
     * @return list<string>
     */
    private function strings(mixed $values, int $count, int $length): array
    {
        return array_values(collect(is_array($values) ? $values : [])
            ->filter(fn ($value): bool => is_string($value) && trim($value) !== '')
            ->map(fn (string $value): string => Str::limit(trim($value), $length, ''))
            ->take($count)
            ->all());
    }
}
