<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            if (Schema::hasColumn('id_card_templates', 'front_placeholders')) {
                $table->dropColumn('front_placeholders');
            }
            if (Schema::hasColumn('id_card_templates', 'back_placeholders')) {
                $table->dropColumn('back_placeholders');
            }
        });
    }

    public function down(): void
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            $table->json('front_placeholders')->nullable();
            $table->json('back_placeholders')->nullable();
        });
    }
};
