<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('organizations', function (Blueprint $table) {
            $table->string('email')->nullable()->after('slug');
            $table->string('phone', 32)->nullable()->after('email');
            $table->string('address')->nullable()->after('phone');
        });

        Schema::table('elections', function (Blueprint $table) {
            $table->enum('public_visibility', ['public', 'private'])->nullable()->after('election_mode');
            $table->index('public_visibility');
        });

        DB::statement("UPDATE elections SET public_visibility = election_mode WHERE public_visibility IS NULL");
    }

    public function down(): void
    {
        Schema::table('elections', function (Blueprint $table) {
            $table->dropIndex(['public_visibility']);
            $table->dropColumn('public_visibility');
        });

        Schema::table('organizations', function (Blueprint $table) {
            $table->dropColumn(['email', 'phone', 'address']);
        });
    }
};
