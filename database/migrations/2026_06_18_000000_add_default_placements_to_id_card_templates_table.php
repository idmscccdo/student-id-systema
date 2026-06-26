<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            $table->json('front_default_placements')->nullable()->after('front_placeholders');
            $table->json('back_default_placements')->nullable()->after('back_placeholders');
        });
    }

    public function down(): void
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            $table->dropColumn('front_default_placements');
            $table->dropColumn('back_default_placements');
        });
    }
};
