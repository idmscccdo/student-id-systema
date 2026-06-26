<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            if (!Schema::hasColumn('id_card_templates', 'front_placeholders')) {
                $table->json('front_placeholders')->nullable()->after('back_image_path');
            }
            if (!Schema::hasColumn('id_card_templates', 'back_placeholders')) {
                $table->json('back_placeholders')->nullable()->after('front_placeholders');
            }
        });
    }

    public function down()
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            $table->dropColumn(['front_placeholders', 'back_placeholders']);
        });
    }
};