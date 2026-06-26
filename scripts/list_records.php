<?php

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Student;
use App\Models\IDCardTemplate;

$students = Student::query()->limit(20)->get(['id','id_number','first_name','last_name'])->toArray();
$templates = IDCardTemplate::query()->limit(20)->get(['id','name'])->toArray();

echo json_encode(['students' => $students, 'templates' => $templates], JSON_PRETTY_PRINT);
