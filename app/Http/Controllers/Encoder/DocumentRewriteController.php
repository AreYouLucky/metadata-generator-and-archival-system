<?php

namespace App\Http\Controllers\Encoder;

use App\Http\Controllers\Controller;
use App\Http\Requests\Encoder\ShowDocumentRewriteRequest;
use App\Http\Requests\Encoder\StoreDocumentRewriteRequest;
use App\Jobs\RewritePassageJob;
use App\Models\Document;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * The editor's AI menu on highlighted text: the rework runs in the
 * background and the editor checks back for it, then shows it to accept or
 * discard. The document itself only changes when the author accepts.
 */
class DocumentRewriteController extends Controller
{
    public function store(StoreDocumentRewriteRequest $request, Document $document): JsonResponse
    {
        $rewriteId = (string) Str::uuid();

        Cache::put(RewritePassageJob::cacheKey($document, $rewriteId), ['status' => 'pending'], now()->addMinutes(RewritePassageJob::TTL_MINUTES));
        RewritePassageJob::dispatch(
            $document,
            $rewriteId,
            (string) $request->validated('action'),
            $request->validated('tone'),
            (string) $request->validated('text'),
        );

        return response()->json(['id' => $rewriteId], 202);
    }

    public function show(ShowDocumentRewriteRequest $request, Document $document): JsonResponse
    {
        /** @var array{status: string, text?: string, error?: string}|null $state */
        $state = Cache::get(RewritePassageJob::cacheKey($document, $request->rewriteId()));

        abort_if($state === null, 404);

        return response()->json($state);
    }
}
