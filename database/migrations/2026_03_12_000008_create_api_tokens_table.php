<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('api_tokens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('voter_id')->constrained()->cascadeOnDelete()->cascadeOnUpdate();
            $table->string('name', 100)->default('default');
            $table->string('token_hash', 64); // sha256
            $table->dateTime('last_used_at')->nullable();
            $table->timestamps();
            $table->unique(['voter_id', 'token_hash']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('api_tokens');
    }
};
