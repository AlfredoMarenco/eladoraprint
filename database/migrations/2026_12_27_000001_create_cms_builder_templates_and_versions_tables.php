<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('cms_templates')) {
            Schema::create('cms_templates', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('type', 32)->default('section'); // section | page
                $table->string('category', 100)->nullable();
                $table->string('description', 300)->nullable();
                $table->json('payload');
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('cms_page_versions')) {
            Schema::create('cms_page_versions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('page_id')->constrained('pages')->cascadeOnDelete();
                $table->string('version_label', 120)->default('Borrador guardado');
                $table->json('blocks');
                $table->json('meta')->nullable();
                $table->boolean('is_published_snapshot')->default(false);
                $table->unsignedBigInteger('created_by')->nullable();
                $table->timestamps();

                $table->index(['page_id', 'created_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('cms_page_versions');
        Schema::dropIfExists('cms_templates');
    }
};
