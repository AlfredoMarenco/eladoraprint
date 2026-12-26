<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('cms_media_folders')) {
            Schema::create('cms_media_folders', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('parent_id')->nullable()->index();
                $table->string('name');
                $table->string('slug')->index();
                $table->integer('sort_order')->default(0);
                $table->boolean('is_system')->default(false);
                $table->timestamps();

                $table->foreign('parent_id')
                    ->references('id')
                    ->on('cms_media_folders')
                    ->nullOnDelete();
            });
        }

        Schema::table('cms_media', function (Blueprint $table) {
            if (! Schema::hasColumn('cms_media', 'folder_id')) {
                $table->unsignedBigInteger('folder_id')->nullable()->after('id')->index();
                $table->foreign('folder_id')
                    ->references('id')
                    ->on('cms_media_folders')
                    ->nullOnDelete();
            }
            if (! Schema::hasColumn('cms_media', 'original_name')) {
                $table->string('original_name')->nullable()->after('name');
            }
            if (! Schema::hasColumn('cms_media', 'description')) {
                $table->text('description')->nullable()->after('alt_text');
            }
            if (! Schema::hasColumn('cms_media', 'width')) {
                $table->integer('width')->nullable()->after('size_bytes');
            }
            if (! Schema::hasColumn('cms_media', 'height')) {
                $table->integer('height')->nullable()->after('width');
            }
            if (! Schema::hasColumn('cms_media', 'extension')) {
                $table->string('extension', 20)->nullable()->after('mime_type');
            }
        });
    }

    public function down(): void
    {
        Schema::table('cms_media', function (Blueprint $table) {
            if (Schema::hasColumn('cms_media', 'folder_id')) {
                $table->dropForeign(['folder_id']);
                $table->dropColumn('folder_id');
            }
            foreach (['original_name', 'description', 'width', 'height', 'extension'] as $col) {
                if (Schema::hasColumn('cms_media', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::dropIfExists('cms_media_folders');
    }
};
