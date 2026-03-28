<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('elections', function (Blueprint $table) {
            $table->enum('election_mode', ['public', 'private'])->default('private')->after('status');
            $table->string('admin_contact_email')->nullable()->after('election_mode');
        });
    }

    public function down(): void
    {
        Schema::table('elections', function (Blueprint $table) {
            $table->dropColumn(['election_mode', 'admin_contact_email']);
        });
    }
};
