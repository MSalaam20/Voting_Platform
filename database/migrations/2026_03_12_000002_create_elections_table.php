<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('elections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained('organizations')->cascadeOnDelete()->cascadeOnUpdate();
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->string('position', 150)->nullable();
            $table->dateTime('start_time');
            $table->dateTime('end_time');
            $table->enum('status', ['draft','scheduled','open','closed','archived'])->default('draft');
            $table->json('eligibility_criteria')->nullable();
            $table->integer('voter_cap')->nullable();
            $table->string('voting_method', 50)->nullable();
            $table->timestamps();
            $table->index('status');
            $table->index(['start_time','end_time']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('elections');
    }
};
