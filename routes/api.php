<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\StudentController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\StudentMediaController;
use App\Http\Controllers\API\ExternalApiController;
use App\Http\Controllers\API\IDCardTemplateController;
use App\Http\Controllers\API\TemplateConfigurationController;
use App\Http\Controllers\API\TemplateController;

// ID Card Template Routes
Route::apiResource('templates', IDCardTemplateController::class);

// Add these routes for activate/deactivate (using PATCH method)
Route::patch('/templates/{id}/activate', [IDCardTemplateController::class, 'activate']);
Route::patch('/templates/{id}/deactivate', [IDCardTemplateController::class, 'deactivate']);

// Keep the existing routes
Route::post('/templates/{id}/set-default', [IDCardTemplateController::class, 'setDefault']);
Route::post('/templates/{id}/set-default-placements', [TemplateController::class, 'setDefaultFromStudent']);
Route::post('/templates/{id}/placeholders', [TemplateConfigurationController::class, 'update']);

// Save/fetch per-student template placements
Route::post('/student-templates', [TemplateController::class, 'save']);
Route::get('/student-templates/{studentIdNumber}', [TemplateController::class, 'show']);

Route::prefix('students')->group(function () {
    Route::post('{id}/photo', [StudentMediaController::class, 'savePhoto']);
    Route::post('{id}/signature', [StudentMediaController::class, 'saveSignature']);
    Route::post('{id}/barcode', [StudentMediaController::class, 'saveBarcode']);
    Route::get('{id}/media', [StudentMediaController::class, 'getMedia']);
    Route::delete('{id}/media/{mediaId}', [StudentMediaController::class, 'deleteMedia']);
});

Route::post('/login', [AuthController::class, 'login']);
Route::apiResource('students', StudentController::class);
Route::get('/external-data', [ExternalApiController::class, 'fetch']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
});