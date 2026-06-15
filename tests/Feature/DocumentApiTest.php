<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DocumentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_and_fetch_documents(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user, ['*']);

        $response = $this->postJson('/api/documents', ['title' => 'Draft']);

        $response->assertStatus(201)
            ->assertJsonPath('owner_id', $user->id)
            ->assertJsonPath('title', 'Draft');

        $this->assertDatabaseHas('documents', ['title' => 'Draft', 'owner_id' => $user->id]);
    }

    public function test_uploaded_content_is_persisted(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user, ['*']);

        $response = $this->postJson('/api/documents', [
            'title' => 'Imported Note',
            'content' => '# Hello from file',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('content', '# Hello from file');

        $this->assertDatabaseHas('documents', [
            'title' => 'Imported Note',
            'content' => '# Hello from file',
        ]);
    }

    public function test_shared_documents_are_visible_to_collaborators(): void
    {
        $owner = User::factory()->create();
        $editor = User::factory()->create();
        $document = Document::create([
            'owner_id' => $owner->id,
            'title' => 'Shared Draft',
            'content' => 'Hello world',
        ]);

        $document->shares()->create(['user_id' => $editor->id]);

        Sanctum::actingAs($editor, ['*']);

        $response = $this->getJson('/api/documents');

        $response->assertStatus(200)
            ->assertJsonFragment(['id' => $document->id, 'title' => 'Shared Draft']);
    }
}
