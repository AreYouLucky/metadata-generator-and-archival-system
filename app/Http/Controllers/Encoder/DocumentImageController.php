<?php

namespace App\Http\Controllers\Encoder;

use App\Http\Controllers\Controller;
use App\Http\Requests\Encoder\ShowDocumentImageRequest;
use App\Http\Requests\Encoder\StoreDocumentImageRequest;
use App\Models\Document;
use App\Models\DocumentImage;
use App\Services\Documents\DocumentHtml;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Photos the author adds to a document, kept on the private media disk under
 * a generated name and served only behind the document policy.
 */
class DocumentImageController extends Controller
{
    public function store(StoreDocumentImageRequest $request, Document $document): JsonResponse
    {
        $upload = $request->upload();
        $extension = $upload->getMimeType() === 'image/png' ? 'png' : 'jpg';
        $path = $upload->storeAs("{$document->storageDirectory()}/images", Str::random(40).".{$extension}", 'media');

        $image = new DocumentImage;
        $image->forceFill([
            'document_id' => $document->id,
            'path' => $path,
            'mime_type' => $extension === 'png' ? 'image/png' : 'image/jpeg',
            'size' => (int) $upload->getSize(),
        ])->save();

        return response()->json(['id' => $image->id, 'url' => DocumentHtml::imageUrl($document, $image->id)], 201);
    }

    public function show(ShowDocumentImageRequest $request, Document $document, DocumentImage $image): BinaryFileResponse
    {
        $disk = Storage::disk('media');
        abort_unless($disk->exists($image->path), 404);

        return response()->file($disk->path($image->path), [
            'Content-Type' => $image->mime_type,
            'Cache-Control' => 'private, max-age=86400',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
