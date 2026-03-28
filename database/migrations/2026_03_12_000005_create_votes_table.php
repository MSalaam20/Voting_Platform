<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('votes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('election_id')->constrained()->cascadeOnDelete()->cascadeOnUpdate();
            $table->foreignId('voter_id')->constrained()->restrictOnDelete()->cascadeOnUpdate();
            $table->foreignId('candidate_id')->constrained()->restrictOnDelete()->cascadeOnUpdate();
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['election_id', 'voter_id']); // enforce one vote per voter per election
            $table->index('candidate_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('votes');
    }
};
