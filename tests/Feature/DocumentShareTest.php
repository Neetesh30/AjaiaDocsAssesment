<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DocumentShareTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_share_document_with_another_user(): void
    {
        $owner = User::factory()->create();
        $editor = User::factory()->create(['email' => 'shared@example.com']);
        $document = Document::create([
            'owner_id' => $owner->id,
            'title' => 'Shared Draft',
            'content' => '<p>Hello</p>',
        ]);

        Sanctum::actingAs($owner, ['*']);

        $response = $this->postJson("/api/documents/{$document->id}/share", [
            'email' => $editor->email,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('message', 'Document shared successfully');

        $this->assertDatabaseHas('document_shares', [
            'document_id' => $document->id,
            'user_id' => $editor->id,
        ]);
    }
}
