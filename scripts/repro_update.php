<?php

require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Http\UploadedFile;
use Illuminate\Http\Request;

$frontPath = __DIR__ . '/../public/storage/templates/front/mYBkcqFdzOADRBWJ8D3PZwoUPcx4TyydBDgfcFyN.png';
$backPath = __DIR__ . '/../public/storage/templates/back/gTmnRNkxCOTt60krfeYk4VFZuEFFi5zgPfaHlUCw.png';

if (!file_exists($frontPath) || !file_exists($backPath)) {
    echo "Missing sample files\n";
    exit(1);
}

$front = new UploadedFile($frontPath, 'front.png', null, null, true);
$back = new UploadedFile($backPath, 'back.png', null, null, true);

$id = 13; // template created previously

$request = Request::create('/api/templates/' . $id, 'POST', ['_method' => 'PUT'], [], [
    'front_image' => $front,
    'back_image' => $back,
]);

$controller = app(App\Http\Controllers\API\IDCardTemplateController::class);
$response = $controller->update($request, $id);

echo $response->getContent();

$template = App\Models\IDCardTemplate::find($id);
if ($template) {
    echo "\nAfter update paths:\n";
    echo "front_image_path: {$template->front_image_path}\n";
    echo "back_image_path: {$template->back_image_path}\n";
}
