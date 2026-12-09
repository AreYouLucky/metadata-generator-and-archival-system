<?php

namespace App\Models;

use App\Enums\DocumentKind;
use App\Enums\DocumentStatus;
use Carbon\CarbonImmutable as Carbon;
use Database\Factories\DocumentFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * An article or minutes the AI wrote from processed videos, then edited by
 * its author. The body is sanitised HTML (DocumentHtml); its pictures are the
 * source videos' key frames and the author's uploads, served behind the
 * document policy. Status, model and error are set by the system.
 *
 * @property string $id
 * @property int $created_by
 * @property string|null $project_id
 * @property DocumentKind $kind
 * @property DocumentStatus $status
 * @property string $title
 * @property string|null $body
 * @property string|null $instructions
 * @property string|null $model
 * @property string|null $error
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['title', 'body'])]
class Document extends Model
{
    /** @use HasFactory<DocumentFactory> */
    use HasFactory, HasUlids;

    /**
     * Defaults mirrored from the migration so new models see them before a refresh.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'status' => 'generating',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kind' => DocumentKind::class,
            'status' => DocumentStatus::class,
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return BelongsTo<Project, $this>
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    /**
     * The videos the document was written from, in the order they were given.
     *
     * @return BelongsToMany<Record, $this>
     */
    public function records(): BelongsToMany
    {
        return $this->belongsToMany(Record::class)->withPivot('position')->orderByPivot('position');
    }

    /**
     * @return HasMany<DocumentImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(DocumentImage::class);
    }

    /**
     * Where the document's own files (uploads, exports) live on the media disk.
     */
    public function storageDirectory(): string
    {
        return "documents/{$this->id}";
    }
}
