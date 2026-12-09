<?php

namespace Database\Factories;

use App\Models\Document;
use App\Models\DocumentImage;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<DocumentImage>
 */
class DocumentImageFactory extends Factory
{
    /**
     * An uploaded photo (the file itself is not created).
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'document_id' => Document::factory(),
            'path' => fn (array $attributes) => "documents/{$attributes['document_id']}/images/".Str::random(40).'.jpg',
            'mime_type' => 'image/jpeg',
            'size' => 120_000,
        ];
    }
}
