<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('api_tokens', function (Blueprint $table) {
            $table->foreignId('invitation_token_id')->nullable()->after('election_id')->constrained('invitation_tokens')->nullOnDelete();
            $table->string('browser_fingerprint', 128)->nullable()->after('name');
            $table->index(['invitation_token_id']);
        });
    }

    public function down(): void
    {
        Schema::table('api_tokens', function (Blueprint $table) {
            $table->dropConstrainedForeignId('invitation_token_id');
            $table->dropColumn(['browser_fingerprint']);
        });
    }
};
