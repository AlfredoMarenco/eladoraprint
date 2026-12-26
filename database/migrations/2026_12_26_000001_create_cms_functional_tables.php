<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('cms_configs')) {
            Schema::create('cms_configs', function (Blueprint $table) {
                $table->id();
                $table->string('section')->unique();
                $table->json('draft_data')->nullable();
                $table->json('published_data')->nullable();
                $table->boolean('has_unpublished_changes')->default(false);
                $table->timestamp('published_at')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('cms_media')) {
            Schema::create('cms_media', function (Blueprint $table) {
                $table->id();
                $table->string('folder')->default('general')->index();
                $table->string('name');
                $table->string('filename');
                $table->string('disk_path');
                $table->string('url');
                $table->string('mime_type')->nullable();
                $table->string('file_type')->default('image')->index();
                $table->unsignedBigInteger('size_bytes')->default(0);
                $table->string('alt_text')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('cms_divisions')) {
            Schema::create('cms_divisions', function (Blueprint $table) {
                $table->id();
                $table->string('slug')->unique();
                $table->string('name');
                $table->string('subtitle')->nullable();
                $table->text('intro_text')->nullable();
                $table->text('description')->nullable();
                $table->string('icon_name')->default('Sparkles');
                $table->string('logo_url')->nullable();
                $table->string('cover_image_url')->nullable();
                $table->json('gallery')->nullable();
                $table->json('services_list')->nullable();
                $table->string('cta_label')->default('Ver más');
                $table->string('cta_url')->nullable();
                $table->integer('sort_order')->default(0);
                $table->boolean('is_visible')->default(true);
                $table->json('draft_data')->nullable();
                $table->boolean('has_unpublished_changes')->default(false);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('cms_banners')) {
            Schema::create('cms_banners', function (Blueprint $table) {
                $table->id();
                $table->string('title');
                $table->text('subtitle')->nullable();
                $table->string('banner_type')->default('top_bar');
                $table->string('image_url')->nullable();
                $table->string('cta_label')->nullable();
                $table->string('cta_url')->nullable();
                $table->string('bg_color')->default('#FFE8B6');
                $table->string('text_color')->default('#1F1B16');
                $table->string('button_color')->default('#E5C37C');
                $table->string('placement')->default('all');
                $table->boolean('show_desktop')->default(true);
                $table->boolean('show_tablet')->default(true);
                $table->boolean('show_mobile')->default(true);
                $table->timestamp('starts_at')->nullable();
                $table->timestamp('ends_at')->nullable();
                $table->boolean('is_active')->default(false);
                $table->integer('sort_order')->default(0);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('cms_forms')) {
            Schema::create('cms_forms', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('slug')->unique();
                $table->text('description')->nullable();
                $table->json('fields');
                $table->string('submit_label')->default('Enviar solicitud');
                $table->text('confirmation_message')->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('cms_form_submissions')) {
            Schema::create('cms_form_submissions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('cms_form_id')->constrained('cms_forms')->cascadeOnDelete();
                $table->json('payload');
                $table->string('contact_name')->nullable();
                $table->string('contact_email')->nullable();
                $table->string('contact_phone')->nullable();
                $table->string('universe')->default('print');
                $table->string('source_url')->nullable();
                $table->string('status')->default('new');
                $table->unsignedBigInteger('client_id')->nullable();
                $table->unsignedBigInteger('opportunity_id')->nullable();
                $table->text('notes')->nullable();
                $table->timestamps();
            });
        }

        Schema::table('pages', function (Blueprint $table) {
            if (! Schema::hasColumn('pages', 'draft_blocks')) {
                $table->json('draft_blocks')->nullable()->after('content');
            }
            if (! Schema::hasColumn('pages', 'published_blocks')) {
                $table->json('published_blocks')->nullable()->after('draft_blocks');
            }
            if (! Schema::hasColumn('pages', 'has_unpublished_changes')) {
                $table->boolean('has_unpublished_changes')->default(false)->after('is_published');
            }
            if (! Schema::hasColumn('pages', 'seo_title')) {
                $table->string('seo_title')->nullable()->after('slug');
            }
            if (! Schema::hasColumn('pages', 'og_image_url')) {
                $table->string('og_image_url')->nullable()->after('seo_description');
            }
            if (! Schema::hasColumn('pages', 'noindex')) {
                $table->boolean('noindex')->default(false)->after('og_image_url');
            }
            if (! Schema::hasColumn('pages', 'published_at')) {
                $table->timestamp('published_at')->nullable()->after('has_unpublished_changes');
            }
        });

        Schema::table('categories', function (Blueprint $table) {
            if (! Schema::hasColumn('categories', 'description')) {
                $table->text('description')->nullable()->after('slug');
            }
            if (! Schema::hasColumn('categories', 'image_url')) {
                $table->string('image_url')->nullable()->after('description');
            }
            if (! Schema::hasColumn('categories', 'type')) {
                $table->string('type')->default('category')->after('image_url');
            }
            if (! Schema::hasColumn('categories', 'scope')) {
                $table->string('scope')->default('all')->after('type');
            }
            if (! Schema::hasColumn('categories', 'sort_order')) {
                $table->integer('sort_order')->default(0)->after('scope');
            }
            if (! Schema::hasColumn('categories', 'is_active')) {
                $table->boolean('is_active')->default(true)->after('sort_order');
            }
        });

        Schema::table('projects', function (Blueprint $table) {
            if (! Schema::hasColumn('projects', 'division')) {
                $table->string('division')->nullable()->after('category_id');
            }
            if (! Schema::hasColumn('projects', 'is_featured')) {
                $table->boolean('is_featured')->default(false)->after('is_published');
            }
            if (! Schema::hasColumn('projects', 'seo_title')) {
                $table->string('seo_title')->nullable()->after('is_featured');
            }
            if (! Schema::hasColumn('projects', 'seo_description')) {
                $table->text('seo_description')->nullable()->after('seo_title');
            }
        });

        Schema::table('products', function (Blueprint $table) {
            if (! Schema::hasColumn('products', 'promo_price')) {
                $table->decimal('promo_price', 10, 2)->nullable()->after('base_price');
            }
            if (! Schema::hasColumn('products', 'sku')) {
                $table->string('sku')->nullable()->after('slug');
            }
            if (! Schema::hasColumn('products', 'category_id')) {
                $table->unsignedBigInteger('category_id')->nullable()->after('id');
            }
            if (! Schema::hasColumn('products', 'is_featured')) {
                $table->boolean('is_featured')->default(false)->after('is_active');
            }
            if (! Schema::hasColumn('products', 'customization_options')) {
                $table->json('customization_options')->nullable()->after('stock');
            }
            if (! Schema::hasColumn('products', 'seo_title')) {
                $table->string('seo_title')->nullable()->after('is_featured');
            }
            if (! Schema::hasColumn('products', 'seo_description')) {
                $table->text('seo_description')->nullable()->after('seo_title');
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cms_form_submissions');
        Schema::dropIfExists('cms_forms');
        Schema::dropIfExists('cms_banners');
        Schema::dropIfExists('cms_divisions');
        Schema::dropIfExists('cms_media');
        Schema::dropIfExists('cms_configs');
    }
};
