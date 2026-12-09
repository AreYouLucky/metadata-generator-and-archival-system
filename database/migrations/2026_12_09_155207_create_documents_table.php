<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Articles and minutes written by the AI from processed videos, then edited
 * by their author. `document_record` keeps which videos a document was written
 * from (their key frames are the photos it may use); `document_images` holds
 * the photos its author uploads.
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->ulid('id')->primary();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->foreignUlid('project_id')->nullable()->constrained()->nullOnDelete();
            $table->string('kind', 16);
            $table->string('status', 16)->default('generating');
            $table->string('title');
            $table->longText('body')->nullable();
            $table->text('instructions')->nullable();
            $table->string('model')->nullable();
            $table->string('error')->nullable();
            $table->timestamps();

            // The documents list: one author's, newest first.
            $table->index(['created_by', 'created_at']);
            $table->index('created_at');
            $table->index('project_id');
        });

        Schema::create('document_record', function (Blueprint $table) {
            $table->foreignUlid('document_id')->constrained()->cascadeOnDelete();
            $table->foreignUlid('record_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('position')->default(0);

            $table->primary(['document_id', 'record_id']);
            $table->index('record_id');
        });

        Schema::create('document_images', function (Blueprint $table) {
            $table->id();
            $table->foreignUlid('document_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->string('mime_type', 64);
            $table->unsignedInteger('size');
            $table->timestamps();

            $table->index('document_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('document_images');
        Schema::dropIfExists('document_record');
        Schema::dropIfExists('documents');
    }
};
