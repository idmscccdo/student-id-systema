<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use App\Models\Student;

class ExternalApiController extends Controller
{
    public function fetch(Request $request)
    {
        $url = config('services.other_app.url');

        if (! $url) {
            return response()->json(['message' => 'External API URL not configured.'], 500);
        }

        $client = Http::timeout(10);

        // If an API key is configured, attach it. Supports `Authorization: Bearer ...` or custom header.
        $apiKey = config('services.other_app.api_key') ?: env('EXTERNAL_API_KEY');
        $apiKeyHeader = config('services.other_app.api_key_header') ?: env('EXTERNAL_API_KEY_HEADER', 'Authorization');

        if ($apiKey) {
            if (strtolower($apiKeyHeader) === 'authorization') {
                $client = $client->withToken($apiKey);
            } else {
                $client = $client->withHeaders([$apiKeyHeader => $apiKey]);
            }
        }

        $response = $client->get($url);

        if ($response->failed()) {
            return response()->json([
                'message' => 'Failed to fetch external data.',
                'status' => $response->status(),
                'body' => $response->body(),
            ], 502);
        }

        $data = $response->json();

        $importSummary = null;

        if ($request->boolean('import', false)) {
            $importSummary = [
                'created' => 0,
                'updated' => 0,
                'skipped' => 0,
                'errors' => [],
            ];

            $items = $this->normalizeExternalData($data);

            foreach ($items as $index => $item) {
                if (!is_array($item)) {
                    $importSummary['skipped']++;
                    $importSummary['errors'][] = "Item {$index} is not an object.";
                    continue;
                }

                $mapped = [
                    'id_number' => $this->firstAvailable($item, ['id_number', 'rid', 'student_id', 'user_id', 'id', 'student_number', 'number', 'identifier', 'student.id']),
                    'first_name' => $this->firstAvailable($item, ['first_name', 'firstname', 'fname', 'given_name', 'givenName', 'name.first', 'name.given', 'student.first_name']),
                    'middle_name' => $this->firstAvailable($item, ['middle_name', 'middlename', 'mname', 'middleName', 'name.middle']),
                    'last_name' => $this->firstAvailable($item, ['last_name', 'lastname', 'lname', 'surname', 'lastName', 'family_name', 'name.last', 'student.last_name']),
                    'birth_date' => $this->firstAvailable($item, ['birth_date', 'birthdate', 'dob', 'date_of_birth', 'birthdate', 'birth.date']),
                    'home_address' => $this->firstAvailable($item, ['home_address', 'address', 'location.address', 'student.address']),
                    'contact_number' => $this->firstAvailable($item, ['contact_number', 'phone', 'mobile', 'contact', 'phone_number', 'student.phone']),
                    'email_address' => $this->firstAvailable($item, ['email_address', 'email', 'emailAddress', 'student.email']),
                    'emergency_contact_name' => $this->firstAvailable($item, ['emergency_contact_name', 'emergency_name', 'emg_contact_name', 'emergency.contact.name', 'icename']),
                    'emergency_contact_number' => $this->firstAvailable($item, ['emergency_contact_number', 'emergency_number', 'emg_contact_number', 'emergency.contact.number', 'icecontactnumber']),
                    'emergency_contact_address' => $this->firstAvailable($item, ['emergency_contact_address', 'emergency_address', 'emg_contact_address', 'emergency.contact.address', 'iceaddress']),
                    'course' => $this->firstAvailable($item, ['course', 'program', 'major', 'student.course']),
                    'year_level' => $this->firstAvailable($item, ['year_level', 'year', 'level', 'student.year_level']),
                ];

                if (!empty($mapped['email_address']) && !filter_var($mapped['email_address'], FILTER_VALIDATE_EMAIL)) {
                    $mapped['email_address'] = null;
                }

                $attributes = array_filter($mapped, function ($v) {
                    return $v !== null && $v !== '';
                });

                $lookup = [];
                if (!empty($attributes['id_number'])) {
                    $lookup['id_number'] = $attributes['id_number'];
                } elseif (!empty($attributes['email_address'])) {
                    $lookup['email_address'] = $attributes['email_address'];
                } else {
                    $importSummary['skipped']++;
                    $importSummary['errors'][] = "Item {$index} missing both id_number and email_address.";
                    continue;
                }

                try {
                    $student = null;

                    if (!empty($attributes['email_address'])) {
                        $student = Student::where('email_address', $attributes['email_address'])->first();
                    }

                    if (!$student && !empty($attributes['id_number'])) {
                        $student = Student::where('id_number', $attributes['id_number'])->first();
                    }

                    if ($student) {
                        $student->fill($attributes);
                        $student->save();
                        $importSummary['updated']++;
                        continue;
                    }

                    if (empty($attributes['id_number'])) {
                        $importSummary['skipped']++;
                        $importSummary['errors'][] = "Item {$index} missing id_number for new student creation.";
                        continue;
                    }

                    $student = Student::create($attributes);
                    $importSummary['created']++;
                } catch (\Exception $e) {
                    $importSummary['skipped']++;
                    $importSummary['errors'][] = "Item {$index} failed to save: {$e->getMessage()}";
                }
            }
        }

        $payload = $data;
        if ($importSummary !== null) {
            $payload = [
                'import' => $importSummary,
                'original' => $data,
            ];
        }

        return response()->json($payload, $response->status());
    }

    private function firstAvailable(array $item, array $keys)
    {
        foreach ($keys as $k) {
            $value = $this->resolveValue($item, $k);
            if ($value !== null && $value !== '') {
                return $value;
            }
        }

        return null;
    }

    private function resolveValue(array $item, string $key)
    {
        if (array_key_exists($key, $item)) {
            return $item[$key];
        }

        if (strpos($key, '.') === false) {
            return null;
        }

        $parts = explode('.', $key);
        $value = $item;

        foreach ($parts as $part) {
            if (!is_array($value) || !array_key_exists($part, $value)) {
                return null;
            }
            $value = $value[$part];
        }

        return $value;
    }

    private function normalizeExternalData($data)
    {
        if (is_array($data) && $this->isSequentialArray($data)) {
            return $data;
        }

        if (is_array($data) && array_key_exists('data', $data)) {
            return $this->normalizeExternalData($data['data']);
        }

        if (is_array($data) && array_key_exists('users', $data)) {
            return $this->normalizeExternalData($data['users']);
        }

        if (is_array($data) && array_key_exists('students', $data)) {
            return $this->normalizeExternalData($data['students']);
        }

        if (is_array($data)) {
            return [$data];
        }

        return [];
    }

    private function isSequentialArray(array $array)
    {
        return array_keys($array) === range(0, count($array) - 1);
    }
}
