<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('api_tokens', function (Blueprint $table) {
            $table->foreignId('election_id')->nullable()->after('voter_id')->constrained('elections')->nullOnDelete();
            $table->dateTime('expires_at')->nullable()->after('last_used_at');
            $table->dateTime('revoked_at')->nullable()->after('expires_at');
            $table->index(['election_id', 'voter_id']);
        });
    }

    public function down(): void
    {
        Schema::table('api_tokens', function (Blueprint $table) {
            $table->dropConstrainedForeignId('election_id');
            $table->dropColumn(['expires_at', 'revoked_at']);
        });
    }
};
