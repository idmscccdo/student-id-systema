<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            if (!Schema::hasColumn('id_card_templates', 'default_source_student_id')) {
                $table->string('default_source_student_id')->nullable()->after('back_default_placements');
            }
        });
    }

    public function down(): void
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            if (Schema::hasColumn('id_card_templates', 'default_source_student_id')) {
                $table->dropColumn('default_source_student_id');
            }
        });
    }
};
