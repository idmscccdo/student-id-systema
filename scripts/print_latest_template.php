<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$latest = App\Models\IDCardTemplate::orderBy('id', 'desc')->first();
if ($latest) {
    echo $latest->id . "\n";
} else {
    echo "none\n";
}
