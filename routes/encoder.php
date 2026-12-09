<?php

/**
 * Encoder routes (records, uploads, the workspace). Admins pass
 * `role:encoder,admin`, so they use these same routes and pages. URLs follow
 * PROJECT_SPEC §8 (no /encoder prefix).
 */

use App\Http\Controllers\Encoder\AgencyController;
use App\Http\Controllers\Encoder\AgencyOptionsController;
use App\Http\Controllers\Encoder\ApiTokenController;
use App\Http\Controllers\Encoder\AttachmentController;
use App\Http\Controllers\Encoder\AudioExportController;
use App\Http\Controllers\Encoder\BatchController;
use App\Http\Controllers\Encoder\BatchZipController;
use App\Http\Controllers\Encoder\CancelProcessingController;
use App\Http\Controllers\Encoder\CaptionController;
use App\Http\Controllers\Encoder\ClipController;
use App\Http\Controllers\Encoder\ConfirmSuggestionsController;
use App\Http\Controllers\Encoder\ContributorController;
use App\Http\Controllers\Encoder\DescriptiveSuggestionController;
use App\Http\Controllers\Encoder\DocumentController;
use App\Http\Controllers\Encoder\DocumentExportController;
use App\Http\Controllers\Encoder\DocumentFrameImageController;
use App\Http\Controllers\Encoder\DocumentImageController;
use App\Http\Controllers\Encoder\DocumentRewriteController;
use App\Http\Controllers\Encoder\ExportSchemaController;
use App\Http\Controllers\Encoder\FixityController;
use App\Http\Controllers\Encoder\KeywordController;
use App\Http\Controllers\Encoder\MetadataController;
use App\Http\Controllers\Encoder\ProjectController;
use App\Http\Controllers\Encoder\ProjectOptionsController;
use App\Http\Controllers\Encoder\ProjectSeriesController;
use App\Http\Controllers\Encoder\ProvenanceController;
use App\Http\Controllers\Encoder\RecordController;
use App\Http\Controllers\Encoder\RecordExportController;
use App\Http\Controllers\Encoder\RecordFileController;
use App\Http\Controllers\Encoder\RecordFrameController;
use App\Http\Controllers\Encoder\RecordFrameImageController;
use App\Http\Controllers\Encoder\RecordMediaController;
use App\Http\Controllers\Encoder\RecordWaveformController;
use App\Http\Controllers\Encoder\RetryProcessingController;
use App\Http\Controllers\Encoder\ReviewController;
use App\Http\Controllers\Encoder\RightsController;
use App\Http\Controllers\Encoder\SceneController;
use App\Http\Controllers\Encoder\SegmentController;
use App\Http\Controllers\Encoder\SpeakerController;
use App\Http\Controllers\Encoder\SubjectController;
use App\Http\Controllers\Encoder\SubmitRecordController;
use App\Http\Controllers\Encoder\ThumbnailController;
use App\Http\Controllers\Encoder\TitleController;
use App\Http\Controllers\Encoder\TranslationController;
use App\Http\Controllers\Encoder\UploadController;
use App\Http\Controllers\Encoder\WorkController;
use App\Http\Controllers\Encoder\YouTubeConnectionController;
use App\Http\Controllers\Encoder\YouTubePublicationController;
use Illuminate\Support\Facades\Route;

// `catalogue.refresh` clears the public catalogue cache after an admin edits an
// approved record, or anyone edits a project or series.
Route::middleware(['auth', 'verified', 'role:encoder,admin', 'catalogue.refresh'])->group(function () {
    Route::get('records', [RecordController::class, 'index'])->name('records.index');
    Route::get('records/create', [RecordController::class, 'create'])->name('records.create');
    Route::post('records', [RecordController::class, 'store'])->middleware('throttle:ai')->name('records.store');

    Route::middleware('throttle:uploads')->prefix('records/uploads')->name('records.uploads.')->group(function () {
        Route::post('/', [UploadController::class, 'store'])->name('store');
        Route::get('{upload}', [UploadController::class, 'show'])->whereUuid('upload')->name('show');
        Route::post('{upload}/chunks', [UploadController::class, 'chunk'])->whereUuid('upload')->name('chunk');
    });

    // Batches (Phase 6): many files or web addresses at once, and a ZIP of their exports.
    Route::post('batches', [BatchController::class, 'store'])->middleware('throttle:ai')->name('batches.store');
    Route::get('batches/{batch}', [BatchController::class, 'show'])->name('batches.show');
    Route::post('batches/{batch}/zip', [BatchZipController::class, 'store'])->middleware('throttle:6,1')->name('batches.zip.store');
    Route::get('batches/{batch}/download', [BatchZipController::class, 'show'])->name('batches.download');

    Route::get('records/{record}', [RecordController::class, 'show'])->name('records.show');
    Route::patch('records/{record}', [RecordController::class, 'update'])->middleware('throttle:60,1')->name('records.update');
    Route::delete('records/{record}', [RecordController::class, 'destroy'])->middleware('throttle:30,1')->name('records.destroy');
    Route::get('records/{record}/media', RecordMediaController::class)->name('records.media');
    Route::get('records/{record}/waveform', RecordWaveformController::class)->name('records.waveform');
    Route::get('records/{record}/export', RecordExportController::class)->name('records.export');
    // Audio as MP3 or WAV, made from the master in the background, then downloaded.
    Route::post('records/{record}/audio-export', [AudioExportController::class, 'store'])->middleware('throttle:10,1')->name('records.audio-export.store');
    Route::get('records/{record}/audio-export/{format}', [AudioExportController::class, 'show'])->name('records.audio-export.show');
    Route::post('records/{record}/retry', RetryProcessingController::class)->middleware('throttle:ai')->name('records.retry');
    Route::post('records/{record}/cancel', CancelProcessingController::class)->middleware('throttle:30,1')->name('records.cancel');
    Route::post('records/{record}/submit', SubmitRecordController::class)->middleware('throttle:30,1')->name('records.submit');

    Route::patch('records/{record}/transcript/speaker', [SegmentController::class, 'assignSpeaker'])->name('records.transcript.speaker');
    Route::patch('records/{record}/segments/{segment}', [SegmentController::class, 'update'])->name('records.segments.update');
    Route::delete('records/{record}/segments/{segment}', [SegmentController::class, 'destroy'])->name('records.segments.destroy');

    Route::put('records/{record}/contributors', [ContributorController::class, 'sync'])->name('records.contributors.sync');

    Route::post('records/{record}/speakers', [SpeakerController::class, 'store'])->name('records.speakers.store');
    Route::patch('records/{record}/speakers/{speaker}', [SpeakerController::class, 'update'])->scopeBindings()->name('records.speakers.update');

    Route::post('records/{record}/metadata', [MetadataController::class, 'store'])->middleware('throttle:ai')->name('records.metadata.store');
    Route::patch('records/{record}/metadata/{metadata}', [MetadataController::class, 'update'])->name('records.metadata.update');
    Route::post('records/{record}/metadata/{metadata}/activate', [MetadataController::class, 'activate'])->name('records.metadata.activate');
    // Archive panel (Phase 3)
    Route::post('records/{record}/subjects', [SubjectController::class, 'store'])->name('records.subjects.store');
    Route::patch('records/{record}/subjects/{subject}', [SubjectController::class, 'update'])->scopeBindings()->name('records.subjects.update');
    Route::delete('records/{record}/subjects/{subject}', [SubjectController::class, 'destroy'])->scopeBindings()->name('records.subjects.destroy');
    Route::post('records/{record}/keywords', [KeywordController::class, 'store'])->name('records.keywords.store');
    Route::patch('records/{record}/keywords/{keyword}', [KeywordController::class, 'update'])->scopeBindings()->name('records.keywords.update');
    Route::delete('records/{record}/keywords/{keyword}', [KeywordController::class, 'destroy'])->scopeBindings()->name('records.keywords.destroy');
    Route::post('records/{record}/suggestions/confirm', ConfirmSuggestionsController::class)->middleware('throttle:30,1')->name('records.suggestions.confirm');
    Route::post('records/{record}/descriptive-suggestions', DescriptiveSuggestionController::class)->middleware('throttle:ai')->name('records.descriptive-suggestions.store');
    Route::put('records/{record}/rights', RightsController::class)->name('records.rights.update');
    Route::put('records/{record}/provenance', ProvenanceController::class)->name('records.provenance.update');
    Route::post('records/{record}/attachments', [AttachmentController::class, 'store'])->middleware('throttle:30,1')->name('records.attachments.store');
    Route::get('records/{record}/attachments/{attachment}', [AttachmentController::class, 'show'])->scopeBindings()->name('records.attachments.show');
    Route::delete('records/{record}/attachments/{attachment}', [AttachmentController::class, 'destroy'])->scopeBindings()->name('records.attachments.destroy');

    // Visual analysis (Phase 5). A thumbnail at a time runs ffmpeg on the AI service.
    Route::post('records/{record}/thumbnail', [ThumbnailController::class, 'store'])->middleware('throttle:20,1')->name('records.thumbnail.store');
    Route::get('records/{record}/thumbnail', [ThumbnailController::class, 'show'])->name('records.thumbnail');
    Route::get('records/{record}/frames/{frame}/image', RecordFrameImageController::class)->scopeBindings()->name('records.frames.image');
    // Adding a key frame runs ffmpeg on the AI service, like a thumbnail at a time.
    Route::post('records/{record}/frames', [RecordFrameController::class, 'store'])->middleware('throttle:20,1')->name('records.frames.store');
    Route::patch('records/{record}/frames/{frame}', [RecordFrameController::class, 'update'])->middleware('throttle:60,1')->scopeBindings()->name('records.frames.update');
    Route::delete('records/{record}/frames/{frame}', [RecordFrameController::class, 'destroy'])->middleware('throttle:60,1')->scopeBindings()->name('records.frames.destroy');
    Route::post('records/{record}/scenes', [SceneController::class, 'store'])->middleware('throttle:60,1')->name('records.scenes.store');
    Route::patch('records/{record}/scenes/{scene}', [SceneController::class, 'update'])->middleware('throttle:60,1')->scopeBindings()->name('records.scenes.update');
    Route::delete('records/{record}/scenes/{scene}', [SceneController::class, 'destroy'])->middleware('throttle:60,1')->scopeBindings()->name('records.scenes.destroy');

    Route::post('records/{record}/files', [RecordFileController::class, 'store'])->middleware('throttle:ai')->name('records.files.store');
    Route::post('records/{record}/fixity', FixityController::class)->middleware('throttle:6,1')->name('records.fixity');

    Route::post('works', [WorkController::class, 'store'])->middleware('throttle:30,1')->name('works.store');
    Route::get('works/{work}', [WorkController::class, 'show'])->name('works.show');
    Route::patch('works/{work}', [WorkController::class, 'update'])->middleware('throttle:30,1')->name('works.update');

    Route::post('records/{record}/titles', TitleController::class)->middleware('throttle:ai')->name('records.titles.store');

    Route::post('records/{record}/translations', [TranslationController::class, 'store'])->middleware('throttle:ai')->name('records.translations.store');
    Route::get('records/{record}/translations/{language}', [TranslationController::class, 'show'])->name('records.translations.show');
    Route::get('records/{record}/captions/{language}', CaptionController::class)->name('records.captions');

    // Clips (Phase 7): cut in the background by the AI service, then downloaded.
    Route::post('records/{record}/clips', [ClipController::class, 'store'])->middleware('throttle:20,1')->name('records.clips.store');
    Route::get('records/{record}/clips/{clip}', [ClipController::class, 'show'])->scopeBindings()->name('records.clips.show');
    Route::delete('records/{record}/clips/{clip}', [ClipController::class, 'destroy'])->middleware('throttle:60,1')->scopeBindings()->name('records.clips.destroy');

    // YouTube (Phase 7): publish in the background to the user's own channel. Each
    // upload costs a large share of the daily YouTube API quota, hence the low limit.
    Route::post('records/{record}/youtube', [YouTubePublicationController::class, 'store'])->middleware('throttle:youtube')->name('records.youtube.store');
    Route::post('records/{record}/youtube/{youtubePublication}/status', [YouTubePublicationController::class, 'status'])->middleware('throttle:6,1')->scopeBindings()->name('records.youtube.status');

    Route::get('settings/youtube', [YouTubeConnectionController::class, 'index'])->name('youtube.index');
    Route::get('settings/youtube/connect', [YouTubeConnectionController::class, 'redirect'])->middleware('throttle:10,1')->name('youtube.connect');
    Route::get('settings/youtube/callback', [YouTubeConnectionController::class, 'callback'])->middleware('throttle:10,1')->name('youtube.callback');
    Route::delete('settings/youtube', [YouTubeConnectionController::class, 'destroy'])->middleware('throttle:10,1')->name('youtube.destroy');

    // Public API tokens (Phase 7) and the secret that signs API webhooks.
    Route::get('settings/api-tokens', [ApiTokenController::class, 'index'])->name('api-tokens.index');
    Route::post('settings/api-tokens', [ApiTokenController::class, 'store'])->middleware('throttle:10,1')->name('api-tokens.store');
    Route::delete('settings/api-tokens/{token}', [ApiTokenController::class, 'destroy'])->whereNumber('token')->middleware('throttle:30,1')->name('api-tokens.destroy');
    Route::post('settings/api-tokens/webhook-secret', [ApiTokenController::class, 'webhookSecret'])->middleware('throttle:6,1')->name('api-tokens.webhook-secret');

    Route::get('settings/export-schemas', [ExportSchemaController::class, 'index'])->name('export-schemas.index');
    Route::post('settings/export-schemas', [ExportSchemaController::class, 'store'])->middleware('throttle:30,1')->name('export-schemas.store');
    Route::patch('settings/export-schemas/{exportSchema}', [ExportSchemaController::class, 'update'])->middleware('throttle:30,1')->name('export-schemas.update');
    Route::delete('settings/export-schemas/{exportSchema}', [ExportSchemaController::class, 'destroy'])->middleware('throttle:30,1')->name('export-schemas.destroy');

    Route::get('agencies', [AgencyController::class, 'index'])->name('agencies.index');
    Route::get('agencies/options', AgencyOptionsController::class)->name('agencies.options');

    Route::get('reviews', ReviewController::class)->name('reviews.index');

    Route::get('projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::post('projects', [ProjectController::class, 'store'])->middleware('throttle:30,1')->name('projects.store');
    Route::get('projects/options', ProjectOptionsController::class)->name('projects.options');
    Route::get('projects/{project}', [ProjectController::class, 'show'])->name('projects.show');
    // Multipart (sent as POST with _method=PATCH) because it may carry a thumbnail.
    Route::patch('projects/{project}', [ProjectController::class, 'update'])->middleware('throttle:30,1')->name('projects.update');
    Route::delete('projects/{project}', [ProjectController::class, 'destroy'])->middleware('throttle:30,1')->name('projects.destroy');
    Route::get('projects/{project}/thumbnail', [ProjectController::class, 'thumbnail'])->name('projects.thumbnail');
    Route::get('project-series/{series}/records', [ProjectSeriesController::class, 'records'])->name('project-series.records');
    Route::patch('project-series/{series}', [ProjectSeriesController::class, 'update'])->middleware('throttle:30,1')->name('project-series.update');
    Route::post('projects/{project}/series', [ProjectSeriesController::class, 'store'])->middleware('throttle:30,1')->name('projects.series.store');

    // Articles and minutes written by the AI from processed videos (one call each,
    // hence the AI limit), then edited in the browser and downloaded as DOCX or PDF.
    Route::get('documents', [DocumentController::class, 'index'])->name('documents.index');
    Route::post('documents', [DocumentController::class, 'store'])->middleware('throttle:ai')->name('documents.store');
    Route::get('documents/{document}', [DocumentController::class, 'show'])->name('documents.show');
    Route::patch('documents/{document}', [DocumentController::class, 'update'])->middleware('throttle:120,1')->name('documents.update');
    Route::delete('documents/{document}', [DocumentController::class, 'destroy'])->middleware('throttle:30,1')->name('documents.destroy');
    Route::post('documents/{document}/retry', [DocumentController::class, 'retry'])->middleware('throttle:ai')->name('documents.retry');
    Route::post('documents/{document}/images', [DocumentImageController::class, 'store'])->middleware('throttle:60,1')->name('documents.images.store');
    Route::get('documents/{document}/images/{image}', [DocumentImageController::class, 'show'])->scopeBindings()->name('documents.images.show');
    Route::get('documents/{document}/frames/{frame}', DocumentFrameImageController::class)->name('documents.frames.show');
    Route::post('documents/{document}/exports/{format}', [DocumentExportController::class, 'store'])->middleware('throttle:20,1')->name('documents.exports.store');
    Route::get('documents/{document}/exports/{format}', [DocumentExportController::class, 'show'])->middleware('throttle:120,1')->name('documents.exports.show');
    Route::get('documents/{document}/exports/{format}/download', [DocumentExportController::class, 'download'])->name('documents.exports.download');
    // The editor's AI menu on highlighted text (improve, rewrite, shorten, change tone).
    Route::post('documents/{document}/rewrites', [DocumentRewriteController::class, 'store'])->middleware('throttle:ai')->name('documents.rewrites.store');
    Route::get('documents/{document}/rewrites/{rewrite}', [DocumentRewriteController::class, 'show'])->middleware('throttle:120,1')->name('documents.rewrites.show');
});
