<?php

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Http\Request;

$request = Request::create('/api/templates/15', 'POST', [
    '_method' => 'PUT',
    'front_placeholders' => json_encode([['key' => 'FULL_NAME', 'label' => 'Full Name', 'x' => 10, 'y' => 20]]),
    'back_placeholders' => json_encode([]),
]);

$controller = app(App\Http\Controllers\API\IDCardTemplateController::class);
$response = $controller->update($request, 15);
echo $response->getContent();
