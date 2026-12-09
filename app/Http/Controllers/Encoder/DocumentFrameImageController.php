<?php

namespace App\Http\Controllers\Encoder;

use App\Http\Controllers\Controller;
use App\Http\Requests\Encoder\ShowDocumentFrameRequest;
use App\Models\Document;
use App\Models\RecordFrame;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DocumentFrameImageController extends Controller
{
    /**
     * A key frame used as a photo in the document: only frames of the
     * document's own source videos, for whoever may see the document (the
     * videos themselves may belong to other encoders).
     */
    public function __invoke(ShowDocumentFrameRequest $request, Document $document): BinaryFileResponse
    {
        $frame = RecordFrame::query()
            ->whereKey($request->frameId())
            ->whereIn('record_id', $document->records()->select('records.id'))
            ->firstOrFail(['id', 'path']);

        $disk = Storage::disk('media');
        abort_unless($disk->exists($frame->path), 404);

        return response()->file($disk->path($frame->path), [
            'Content-Type' => 'image/jpeg',
            'Cache-Control' => 'private, max-age=86400',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
