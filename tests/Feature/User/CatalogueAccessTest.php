<?php

namespace Tests\Feature\User;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * The catalogue, its media and the location lookups are for signed-in,
 * verified accounts only.
 */
class CatalogueAccessTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array<string, array{0: string, 1: array<string, int>}>
     */
    public static function cataloguePages(): array
    {
        return [
            'catalogue home' => ['catalogue.home', []],
            'browse' => ['catalogue.browse', []],
            'watch page' => ['catalogue.watch', ['record' => 1]],
            'media stream' => ['catalogue.media', ['record' => 1]],
        ];
    }

    /**
     * @param  array<string, int>  $parameters
     */
    #[DataProvider('cataloguePages')]
    public function test_a_guest_is_sent_to_log_in(string $routeName, array $parameters): void
    {
        $this->get(route($routeName, $parameters))->assertRedirect(route('login'));
    }

    public function test_a_guest_cannot_use_the_location_lookups(): void
    {
        $this->getJson(route('locations.regions'))->assertUnauthorized();
    }

    public function test_an_unverified_account_is_sent_to_verify_its_email(): void
    {
        $this->actingAs(User::factory()->unverified()->create())
            ->get(route('catalogue.home'))
            ->assertRedirect(route('verification.notice'));
    }
}
