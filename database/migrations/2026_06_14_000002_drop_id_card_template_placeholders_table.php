<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('id_card_template_placeholders');
    }

    public function down(): void
    {
        Schema::create('id_card_template_placeholders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('template_id')
                ->constrained('id_card_templates')
                ->cascadeOnDelete();
            $table->enum('side', ['front', 'back'])->default('front');
            $table->string('key');
            $table->string('label')->nullable();
            $table->integer('x');
            $table->integer('y');
            $table->integer('width')->nullable();
            $table->integer('height')->nullable();
            $table->integer('rotation')->default(0);
            $table->integer('z_index')->default(0);
            $table->boolean('is_image')->default(false);
            $table->json('style')->nullable();
            $table->timestamps();
        });
    }
};
