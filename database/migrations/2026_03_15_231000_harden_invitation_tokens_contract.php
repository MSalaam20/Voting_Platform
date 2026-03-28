<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invitation_tokens', function (Blueprint $table) {
            $table->string('device_hash', 64)->nullable()->after('token_hash');
        });

        // Keep the newest invitation per voter/election pair before adding a uniqueness contract.
        DB::statement('DELETE t1 FROM invitation_tokens t1 JOIN invitation_tokens t2 ON t1.election_id = t2.election_id AND t1.voter_id = t2.voter_id AND t1.id < t2.id');

        Schema::table('invitation_tokens', function (Blueprint $table) {
            $table->unique(['voter_id', 'election_id'], 'invitation_tokens_voter_election_unique');
        });
    }

    public function down(): void
    {
        Schema::table('invitation_tokens', function (Blueprint $table) {
            $table->dropUnique('invitation_tokens_voter_election_unique');
            $table->dropColumn('device_hash');
        });
    }
};
