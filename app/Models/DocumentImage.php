<?php

namespace App\Models;

use Carbon\CarbonImmutable as Carbon;
use Database\Factories\DocumentImageFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A photo the author uploaded into a document, on the private media disk
 * under a generated name. Every column is set by the upload controller, so
 * nothing is mass-assignable.
 *
 * @property int $id
 * @property string $document_id
 * @property string $path
 * @property string $mime_type
 * @property int $size
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class DocumentImage extends Model
{
    /** @use HasFactory<DocumentImageFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Document, $this>
     */
    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class);
    }
}
