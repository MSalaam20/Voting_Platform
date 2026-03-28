<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('voters', function (Blueprint $table) {
            if (!Schema::hasColumn('voters', 'national_id')) {
                $table->string('national_id', 80)->nullable()->after('phone');
                $table->unique('national_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('voters', function (Blueprint $table) {
            if (Schema::hasColumn('voters', 'national_id')) {
                $table->dropUnique(['national_id']);
                $table->dropColumn('national_id');
            }
        });
    }
};
