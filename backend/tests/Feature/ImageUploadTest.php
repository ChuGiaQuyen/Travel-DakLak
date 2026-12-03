<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ImageUploadTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);

        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->admin->assignRole('admin');
    }

    /**
     * Build a real in-memory PNG upload without requiring the GD extension.
     */
    private function pngUpload(string $name = 'photo.png', int $extraBytes = 0): UploadedFile
    {
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        if ($extraBytes > 0) {
            $png .= str_repeat("\0", $extraBytes);
        }

        $path = tempnam(sys_get_temp_dir(), 'upl');
        file_put_contents($path, $png);

        return new UploadedFile($path, $name, 'image/png', null, true);
    }

    public function test_admin_can_upload_image(): void
    {
        Storage::fake('public');
        Sanctum::actingAs($this->admin);

        $response = $this->postJson('/api/v1/admin/images/upload', [
            'image' => $this->pngUpload('photo.png'),
            'folder' => 'destinations',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.original_name', 'photo.png')
            ->assertJsonStructure(['data' => ['url', 'path', 'original_name', 'size', 'mime_type']]);
    }

    public function test_upload_requires_an_image_file(): void
    {
        Storage::fake('public');
        Sanctum::actingAs($this->admin);

        $this->postJson('/api/v1/admin/images/upload', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['image']);
    }

    public function test_upload_rejects_non_image_file(): void
    {
        Storage::fake('public');
        Sanctum::actingAs($this->admin);

        $file = UploadedFile::fake()->create('doc.pdf', 100, 'application/pdf');

        $this->postJson('/api/v1/admin/images/upload', [
            'image' => $file,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['image']);
    }

    public function test_upload_rejects_oversized_file(): void
    {
        Storage::fake('public');
        Sanctum::actingAs($this->admin);

        // ~6MB (6144 KB) exceeds the 5MB (5120 KB) limit
        $file = $this->pngUpload('big.png', 6 * 1024 * 1024);

        $this->postJson('/api/v1/admin/images/upload', [
            'image' => $file,
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['image']);
    }

    public function test_non_admin_cannot_upload_image(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['role' => 'user']);
        Sanctum::actingAs($user);

        $this->postJson('/api/v1/admin/images/upload', [
            'image' => $this->pngUpload(),
        ])->assertForbidden();
    }
}
