<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The documents list filters by kind (articles or minutes): for one author's
 * documents (encoders) and for everyone's (admins), newest first.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->index(['created_by', 'kind', 'created_at']);
            $table->index(['kind', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('documents', function (Blueprint $table) {
            $table->dropIndex(['kind', 'created_at']);
            $table->dropIndex(['created_by', 'kind', 'created_at']);
        });
    }
};
