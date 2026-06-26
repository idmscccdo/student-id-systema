// database/migrations/xxxx_xx_xx_xxxxxx_create_id_card_templates_table.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('id_card_templates', function (Blueprint $table) {
            $table->id();
            
            // Basic Information
            $table->string('name');
            $table->text('description')->nullable();
            
            // Image paths
            $table->string('front_image_path');
            $table->string('back_image_path')->nullable();
            
            // Placeholders (JSON)
            $table->json('front_placeholders')->nullable();
            $table->json('back_placeholders')->nullable();
            
            // Card dimensions
            $table->string('width')->default('85.6mm');
            $table->string('height')->default('54mm');
            $table->enum('orientation', ['landscape', 'portrait'])->default('landscape');
            
            // Status
            $table->boolean('is_default')->default(false);
            $table->boolean('is_active')->default(true);
            
            // Metadata
            $table->string('created_by')->nullable();
            $table->string('updated_by')->nullable();
            
            $table->timestamps();
            $table->softDeletes();
            
            // Indexes
            $table->index('is_default');
            $table->index('is_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('id_card_templates');
    }
};