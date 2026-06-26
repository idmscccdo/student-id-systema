// database/migrations/xxxx_xx_xx_xxxxxx_create_student_media_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->onDelete('cascade');
            
            // Media type: 'photo', 'signature', 'barcode'
            $table->enum('media_type', ['photo', 'signature', 'barcode']);
            
            // Common fields for all media
            $table->string('file_path');
            $table->string('file_name');
            $table->integer('file_size')->nullable();
            $table->string('mime_type')->nullable();
            $table->boolean('is_active')->default(true);
            
            // Photo specific fields
            $table->string('capture_device')->nullable();
            $table->string('resolution')->nullable();
            
            // Signature specific fields
            $table->string('pen_color')->nullable();
            $table->integer('pen_width')->nullable();
            $table->string('canvas_size')->nullable();
            
            // Barcode specific fields
            $table->string('barcode_format')->nullable();
            $table->integer('barcode_width')->nullable();
            $table->integer('barcode_height')->nullable();
            $table->boolean('show_text')->default(true);
            $table->integer('font_size')->nullable();
            $table->integer('margin')->nullable();
            $table->string('background_color')->nullable();
            $table->string('line_color')->nullable();
            
            $table->timestamps();
            
            // Indexes
            $table->index('student_id');
            $table->index('media_type');
            $table->index('is_active');
            $table->index(['student_id', 'media_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_media');
    }
};