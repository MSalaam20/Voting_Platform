<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('voters', function (Blueprint $table) {
            $table->date('birthdate')->nullable()->after('phone');
            $table->string('invite_passcode_hash')->nullable()->after('birthdate');
        });
    }

    public function down(): void
    {
        Schema::table('voters', function (Blueprint $table) {
            $table->dropColumn(['birthdate', 'invite_passcode_hash']);
        });
    }
};
