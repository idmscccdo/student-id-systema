<?php

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\StudentTemplate;

$all = StudentTemplate::all()->toArray();
echo json_encode($all, JSON_PRETTY_PRINT);

// Helpful output when run from terminal
echo "\nFound " . count($all) . " student_templates rows.\n";
