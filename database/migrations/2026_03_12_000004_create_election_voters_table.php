<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('election_voters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('election_id')->constrained()->cascadeOnDelete()->cascadeOnUpdate();
            $table->foreignId('voter_id')->constrained()->cascadeOnDelete()->cascadeOnUpdate();
            $table->boolean('eligible')->default(false);
            $table->boolean('accredited')->default(false);
            $table->boolean('has_voted')->default(false);
            $table->timestamps();
            $table->unique(['election_id', 'voter_id']);
            $table->index(['eligible','accredited','has_voted']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('election_voters');
    }
};
