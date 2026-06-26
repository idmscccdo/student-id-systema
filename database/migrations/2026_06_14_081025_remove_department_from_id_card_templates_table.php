<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            if (Schema::hasColumn('id_card_templates', 'department')) {
                $table->dropColumn('department');
            }
        });
    }

    public function down()
    {
        Schema::table('id_card_templates', function (Blueprint $table) {
            $table->string('department')->default('All Departments')->after('description');
        });
    }
};