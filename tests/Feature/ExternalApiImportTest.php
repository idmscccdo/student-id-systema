<?php

namespace Tests\Feature;

use App\Models\Student;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ExternalApiImportTest extends TestCase
{
    use RefreshDatabase;

    public function test_import_updates_existing_student_by_email_and_skips_new_without_id_number()
    {
        Student::factory()->create([
            'id_number' => '2024-999',
            'email_address' => 'existing@example.com',
            'first_name' => 'Old',
            'last_name' => 'Name',
        ]);

        config(['services.other_app.url' => 'https://external.test/api/users-data']);

        Http::fake([
            'https://external.test/*' => Http::response([
                [
                    'email' => 'existing@example.com',
                    'first_name' => 'Updated',
                    'last_name' => 'User',
                ],
                [
                    'email' => 'new@example.com',
                    'first_name' => 'New',
                    'last_name' => 'Student',
                ],
                [
                    'id_number' => '2024-123',
                    'email' => 'new2@example.com',
                    'first_name' => 'New2',
                    'last_name' => 'Student2',
                ],
            ], 200),
        ]);

        $response = $this->getJson('/api/external-data?import=true');

        $response->assertOk();
        $response->assertJsonPath('import.created', 1);
        $response->assertJsonPath('import.updated', 1);
        $response->assertJsonPath('import.skipped', 1);

        $this->assertDatabaseHas('students', [
            'email_address' => 'existing@example.com',
            'first_name' => 'Updated',
            'last_name' => 'User',
        ]);

        $this->assertDatabaseMissing('students', [
            'email_address' => 'new@example.com',
        ]);

        $this->assertDatabaseHas('students', [
            'id_number' => '2024-123',
            'email_address' => 'new2@example.com',
        ]);
    }

    public function test_import_response_payload_contains_original_data_and_import_summary()
    {
        config(['services.other_app.url' => 'https://external.test/api/users-data']);

        $payload = [
            'students' => [
                [
                    'id_number' => '2024-456',
                    'email' => 'payload@example.com',
                    'first_name' => 'Payload',
                    'last_name' => 'Test',
                ],
            ],
        ];

        Http::fake([
            'https://external.test/*' => Http::response($payload, 200),
        ]);

        $response = $this->getJson('/api/external-data?import=true');

        $response->assertOk();
        $response->assertJsonStructure([
            'import' => [
                'created',
                'updated',
                'skipped',
                'errors',
            ],
            'original',
        ]);
        $response->assertJsonPath('original.students.0.id_number', '2024-456');
        $response->assertJsonPath('original.students.0.email', 'payload@example.com');
    }
}
