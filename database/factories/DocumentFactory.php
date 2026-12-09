<?php

namespace Database\Factories;

use App\Enums\DocumentKind;
use App\Enums\DocumentStatus;
use App\Models\Document;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Document>
 */
class DocumentFactory extends Factory
{
    /**
     * A finished article, ready to edit.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'created_by' => User::factory()->encoder(),
            'kind' => DocumentKind::Article,
            'status' => DocumentStatus::Ready,
            'title' => fake()->sentence(6),
            'body' => '<p>'.fake()->paragraph().'</p>',
        ];
    }

    public function minutes(): static
    {
        return $this->state(['kind' => DocumentKind::Minutes]);
    }

    /**
     * Still being written by the AI.
     */
    public function generating(): static
    {
        return $this->state(['status' => DocumentStatus::Generating, 'title' => 'Writing…', 'body' => null]);
    }
}
