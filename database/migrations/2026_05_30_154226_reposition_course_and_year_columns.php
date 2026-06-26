<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // For MySQL, we need to recreate the table to change column order
        Schema::table('students', function (Blueprint $table) {
            // Drop the columns first
            $table->dropColumn(['course', 'year_level']);
        });

        Schema::table('students', function (Blueprint $table) {
            // Re-add them in the correct position (after home_address)
            $table->string('course')->nullable()->after('home_address');
            $table->string('year_level')->nullable()->after('course');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['course', 'year_level']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->string('course')->nullable();
            $table->string('year_level')->nullable();
        });
    }
};