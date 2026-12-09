<?php

namespace App\Http\Controllers\Encoder;

use App\Enums\DocumentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Encoder\IndexDocumentsRequest;
use App\Http\Requests\Encoder\StoreDocumentRequest;
use App\Http\Requests\Encoder\UpdateDocumentRequest;
use App\Jobs\GenerateDocumentJob;
use App\Models\Document;
use App\Models\DocumentImage;
use App\Models\Record;
use App\Models\RecordFrame;
use App\Models\User;
use App\Services\Documents\DocumentHtml;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Articles and minutes written by the AI from processed videos chosen on a
 * project page, then edited and downloaded by their author. No approval.
 */
class DocumentController extends Controller
{
    private const int PER_PAGE = 20;

    /** Key frames offered per source video in the editor's picture panel. */
    private const int FRAMES_PER_VIDEO = 80;

    public function __construct(private DocumentHtml $html) {}

    public function index(IndexDocumentsRequest $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $search = $request->validated('q');
        $kind = $request->validated('kind');

        $documents = Document::query()
            ->select(['id', 'created_by', 'project_id', 'kind', 'status', 'title', 'error', 'created_at', 'updated_at'])
            // The start of the body is enough for the excerpt.
            ->selectRaw('substr(body, 1, 2000) as body_start')
            ->when(! $user->isAdmin(), fn (Builder $query) => $query->where('created_by', $user->id))
            ->when($search, fn (Builder $query, string $q) => $query->whereLike('title', '%'.addcslashes($q, '%_\\').'%'))
            ->when($kind, fn (Builder $query, string $kind) => $query->where('kind', $kind))
            ->with(['project:id,title', 'creator:id,name'])
            ->withCount('records')
            ->latest()
            ->paginate(self::PER_PAGE)
            ->withQueryString()
            ->through(fn (Document $document): array => [
                'id' => $document->id,
                'kind' => $document->kind->value,
                'status' => $document->status->value,
                'title' => $document->title,
                'excerpt' => $this->html->excerpt($document->getAttribute('body_start')),
                'error' => $document->error,
                'project' => $document->project?->only(['id', 'title']),
                'author' => $user->isAdmin() ? $document->creator?->name : null,
                'records_count' => $document->records_count ?? 0,
                'created_at' => $document->created_at?->toIso8601String(),
                'updated_at' => $document->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('encoder/documents/index-page/index', [
            'documents' => $documents,
            'filters' => ['q' => $search ?? '', 'kind' => $kind ?? ''],
        ]);
    }

    /**
     * Start writing: the document appears in the list at once (status
     * "generating") and is filled in by GenerateDocumentJob.
     */
    public function store(StoreDocumentRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $kind = $request->kind();
        $sources = $request->sources();

        $document = DB::transaction(function () use ($request, $user, $kind, $sources): Document {
            $document = new Document(['title' => GenerateDocumentJob::placeholderTitle($kind)]);
            $document->forceFill([
                'created_by' => $user->id,
                'project_id' => $request->validated('project_id'),
                'kind' => $kind,
                'status' => DocumentStatus::Generating,
                'instructions' => $request->validated('instructions'),
            ])->save();

            $document->records()->attach(
                $sources->values()->mapWithKeys(fn (Record $record, int $index): array => [$record->id => ['position' => $index]])->all(),
            );

            return $document;
        });

        GenerateDocumentJob::dispatch($document);

        return response()->json([
            'id' => $document->id,
            'url' => route('documents.index'),
        ], 201);
    }

    public function show(Document $document): Response
    {
        Gate::authorize('view', $document);

        $document->load(['project:id,title', 'records:id,title']);
        $recordIds = $document->records->pluck('id');

        $frames = RecordFrame::query()
            ->whereIn('record_id', $recordIds)
            ->orderBy('time_sec')
            ->get(['id', 'record_id', 'time_sec', 'description'])
            ->groupBy('record_id');

        return Inertia::render('encoder/documents/show-page/show', [
            'document' => [
                'id' => $document->id,
                'kind' => $document->kind->value,
                'status' => $document->status->value,
                'title' => $document->title,
                'body' => $document->body ?? '',
                'error' => $document->error,
                'project' => $document->project?->only(['id', 'title']),
                'updated_at' => $document->updated_at?->toIso8601String(),
            ],
            'sources' => $document->records->map(fn (Record $record): array => [
                'id' => $record->id,
                'title' => $record->title,
                'frames' => ($frames[$record->id] ?? collect())
                    ->take(self::FRAMES_PER_VIDEO)
                    ->map(fn (RecordFrame $frame): array => [
                        'id' => $frame->id,
                        'time_sec' => $frame->time_sec,
                        'description' => $frame->description,
                        'url' => DocumentHtml::frameUrl($document, $frame->id),
                    ])
                    ->values()
                    ->all(),
            ])->values()->all(),
            'uploads' => $document->images()
                ->latest()
                ->get(['id'])
                ->map(fn (DocumentImage $image): array => ['id' => $image->id, 'url' => DocumentHtml::imageUrl($document, $image->id)])
                ->all(),
        ]);
    }

    /**
     * Autosave from the editor.
     */
    public function update(UpdateDocumentRequest $request, Document $document): JsonResponse
    {
        $validated = $request->validated();

        if (array_key_exists('title', $validated)) {
            $document->title = trim((string) $validated['title']);
        }

        if (array_key_exists('body', $validated)) {
            $document->body = $this->html->sanitize($document, (string) $validated['body']);
        }

        $document->save();

        return response()->json(['updated_at' => $document->updated_at?->toIso8601String()]);
    }

    /**
     * Write it again after a failure, from the same videos.
     */
    public function retry(Document $document): JsonResponse
    {
        Gate::authorize('update', $document);
        abort_unless($document->status === DocumentStatus::Failed, 409, 'Only a document that failed can be written again.');

        $document->forceFill(['status' => DocumentStatus::Generating, 'error' => null])->save();
        GenerateDocumentJob::dispatch($document);

        return response()->json(['status' => $document->status->value], 202);
    }

    /**
     * Gone for good, with its uploads and exports (the videos stay).
     */
    public function destroy(Document $document): JsonResponse
    {
        Gate::authorize('delete', $document);

        Storage::disk('media')->deleteDirectory($document->storageDirectory());
        $document->delete();

        return response()->json(['deleted' => true]);
    }
}
