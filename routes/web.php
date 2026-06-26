<?php

use Illuminate\Support\Facades\Route;
// Route for login page
Route::get('/login', function () {
    return view('app');
})->name('login');

// Catch all other routes and return the React app
Route::get('/{any}', function () {
    return view('app');
})->where('any', '.*');