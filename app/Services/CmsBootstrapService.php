<?php

namespace App\Services;

use App\Models\BusinessSetting;
use App\Models\CmsBanner;
use App\Models\CmsConfig;
use App\Models\CmsDivision;
use App\Models\CmsForm;
use App\Models\CmsMedia;
use App\Models\CmsMediaFolder;
use App\Models\CmsTemplate;
use App\Models\Page;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class CmsBootstrapService
{
    public static function ensureInitialized(): void
    {
        if (! Schema::hasTable('cms_configs')) {
            return;
        }

        // 1. Seed CmsConfig defaults
        foreach (self::defaultConfigs() as $section => $data) {
            CmsConfig::firstOrCreate(
                ['section' => $section],
                [
                    'draft_data' => $data,
                    'published_data' => $data,
                    'has_unpublished_changes' => false,
                    'published_at' => now(),
                ]
            );
        }

        // 2. Seed CmsDivision defaults (Eladora Print, Studio, Moments)
        if (CmsDivision::count() === 0) {
            foreach (self::defaultDivisions() as $division) {
                CmsDivision::create($division);
            }
        }

        // 3. Seed Home Page with structured blocks if missing or empty
        $homePage = Page::where('slug', 'home')->first();
        if (! $homePage) {
            $blocks = self::defaultHomeBlocks();
            Page::create([
                'title' => 'Inicio',
                'slug' => 'home',
                'seo_title' => 'Eladora — Impresión Fina, Experiencias y Diseño',
                'seo_description' => 'Un universo creativo donde las ideas toman forma a través del diseño, el papel y las experiencias.',
                'content' => [],
                'draft_blocks' => $blocks,
                'published_blocks' => $blocks,
                'is_published' => true,
                'has_unpublished_changes' => false,
                'published_at' => now(),
            ]);
        } elseif (empty($homePage->published_blocks) && empty($homePage->draft_blocks)) {
            $blocks = self::defaultHomeBlocks();
            $homePage->update([
                'draft_blocks' => $blocks,
                'published_blocks' => $blocks,
                'published_at' => $homePage->published_at ?? now(),
            ]);
        }

        // 4. Seed base static media items
        if (CmsMedia::count() === 0) {
            $baseMedia = [
                [
                    'folder' => 'identidad',
                    'name' => 'Logo Eladora',
                    'filename' => 'logo.png',
                    'disk_path' => '/images/logo.png',
                    'url' => '/images/logo.png',
                    'mime_type' => 'image/png',
                    'file_type' => 'image',
                    'size_bytes' => 81062,
                    'alt_text' => 'Logotipo oficial de Eladora',
                ],
                [
                    'folder' => 'divisiones',
                    'name' => 'Eladora Print — Papelería',
                    'filename' => 'eladora_print.jpg',
                    'disk_path' => '/images/eladora_print.jpg',
                    'url' => '/images/eladora_print.jpg',
                    'mime_type' => 'image/jpeg',
                    'file_type' => 'image',
                    'size_bytes' => 934404,
                    'alt_text' => 'Papelería fina e impresión boutique de Eladora Print',
                ],
                [
                    'folder' => 'divisiones',
                    'name' => 'Eladora Moments — Barra Creativa',
                    'filename' => 'eladora_moments.jpg',
                    'disk_path' => '/images/eladora_moments.jpg',
                    'url' => '/images/eladora_moments.jpg',
                    'mime_type' => 'image/jpeg',
                    'file_type' => 'image',
                    'size_bytes' => 778269,
                    'alt_text' => 'Barra creativa personalizada para eventos Eladora Moments',
                ],
                [
                    'folder' => 'divisiones',
                    'name' => 'Eladora Studio — Diseño Digital',
                    'filename' => 'eladora_studio.jpg',
                    'disk_path' => '/images/eladora_studio.jpg',
                    'url' => '/images/eladora_studio.jpg',
                    'mime_type' => 'image/jpeg',
                    'file_type' => 'image',
                    'size_bytes' => 676548,
                    'alt_text' => 'Diseño digital y soluciones creativas Eladora Studio',
                ],
                [
                    'folder' => 'nosotros',
                    'name' => 'Daniela Eloísa — Fundadora',
                    'filename' => 'daniela_eloisa_portrait.jpg',
                    'disk_path' => '/images/daniela_eloisa_portrait.jpg',
                    'url' => '/images/daniela_eloisa_portrait.jpg',
                    'mime_type' => 'image/jpeg',
                    'file_type' => 'image',
                    'size_bytes' => 775408,
                    'alt_text' => 'Daniela Eloísa, fundadora de Eladora',
                ],
            ];

            foreach ($baseMedia as $item) {
                CmsMedia::create($item);
            }
        }

        // 5. Seed default contact form
        if (CmsForm::count() === 0) {
            CmsForm::create([
                'name' => 'Contacto y Cotización Web',
                'slug' => 'contacto-web',
                'description' => 'Formulario principal de contacto y solicitud de cotización desde eladora.com.mx.',
                'fields' => [
                    ['id' => 'name', 'label' => 'Nombre completo', 'type' => 'text', 'required' => true, 'placeholder' => 'Tu nombre'],
                    ['id' => 'email', 'label' => 'Correo electrónico', 'type' => 'email', 'required' => true, 'placeholder' => 'tu@correo.com'],
                    ['id' => 'phone', 'label' => 'Teléfono / WhatsApp', 'type' => 'tel', 'required' => true, 'placeholder' => '999 000 0000'],
                    [
                        'id' => 'universe',
                        'label' => 'División de interés',
                        'type' => 'select',
                        'required' => true,
                        'options' => ['Eladora Print', 'Eladora Moments', 'Eladora Studio'],
                    ],
                    ['id' => 'message', 'label' => 'Cuéntanos tu idea', 'type' => 'textarea', 'required' => true, 'placeholder' => 'Describe tu proyecto, fecha estimada o cantidad...'],
                ],
                'submit_label' => 'Enviar solicitud',
                'confirmation_message' => '¡Gracias por escribirnos! Recibimos tu solicitud y nos pondremos en contacto contigo muy pronto.',
                'is_active' => true,
            ]);
        }

        // 6. Seed Media Folders and backfill existing media folder_id without moving files
        self::ensureMediaFoldersInitialized();

        // 7. Seed 'about' page if missing so /about is 100% CMS-managed
        if (! Page::where('slug', 'about')->exists()) {
            $aboutBlocks = [
                [
                    'id' => 'blk-about-founder',
                    'type' => 'founder',
                    'hidden' => false,
                    'data' => [
                        'eyebrow' => 'SOBRE ELADORA',
                        'name_italic' => 'Daniela',
                        'name_bold' => 'Eloísa',
                        'role' => 'Diseñadora gráfica y mente creativa',
                        'paragraph_1' => 'Soy la creadora y fundadora del universo Eladora, una apasionada por el diseño gráfico, la textura del papel y la creación de experiencias tangibles que conectan de forma genuina.',
                        'paragraph_2' => 'Mi enfoque es artesanal y detallista. Cada proyecto que pasa por mis manos es tratado como una obra única: desde papelería fina y empaques hasta barras creativas para eventos y diseño digital estratégico.',
                        'image' => '/images/daniela_eloisa_portrait.jpg',
                        'layout_style' => 'right',
                        'show_watermark' => true,
                        'button_label' => 'Trabajemos Juntos',
                        'button_href' => 'whatsapp',
                    ],
                    'style' => ['bgColor' => '#FFFBF4', 'paddingY' => 'lg'],
                ],
            ];
            Page::create([
                'title' => 'Sobre Mí',
                'slug' => 'about',
                'seo_title' => 'Sobre Mí — Eladora',
                'seo_description' => 'Conoce a Daniela Eloísa, diseñadora gráfica y fundadora de Eladora.',
                'content' => [],
                'draft_blocks' => $aboutBlocks,
                'published_blocks' => $aboutBlocks,
                'is_published' => true,
                'has_unpublished_changes' => false,
                'published_at' => now(),
            ]);
        }

        // 8. Seed editable Division landing pages (eladora-print, eladora-moments, eladora-studio)
        self::ensureDivisionPagesInitialized();

        // 9. Backfill empty existing pages (e.g. portafolio, sobre-eladora) without changing publish state
        foreach (Page::all() as $existingPage) {
            if (empty($existingPage->draft_blocks) && empty($existingPage->published_blocks)) {
                $fallbackBlocks = [
                    [
                        'id' => 'blk-'.Str::random(6),
                        'type' => 'heading',
                        'hidden' => false,
                        'data' => [
                            'eyebrow' => 'ELADORA',
                            'text' => $existingPage->title,
                            'subtitle' => $existingPage->seo_description ?: 'Contenido editable desde el Constructor Visual.',
                            'level' => 'h1',
                        ],
                        'style' => ['textAlign' => 'center', 'paddingY' => 'lg', 'bgColor' => '#FFFBF4'],
                    ],
                ];
                $existingPage->update([
                    'draft_blocks' => $fallbackBlocks,
                    'published_blocks' => $existingPage->is_published ? $fallbackBlocks : [],
                ]);
            }
        }

        // 10. Seed starter reusable templates
        self::ensureTemplatesInitialized();
    }

    public static function ensureDivisionPagesInitialized(): void
    {
        $divisionPages = [
            [
                'slug' => 'eladora-print',
                'title' => 'Eladora Print',
                'seo_title' => 'Eladora Print — Papelería Social y Creativa',
                'seo_description' => 'Papelería fina, invitaciones impresas, etiquetas, empaques y detalles personalizados.',
                'eyebrow' => 'ELADORA PRINT',
                'subtitle' => 'Papelería fina, invitaciones, etiquetas, empaques y piezas personalizadas con acabados artesanales.',
                'image' => '/images/eladora_print.jpg',
                'division_slug' => 'eladora-print',
            ],
            [
                'slug' => 'eladora-moments',
                'title' => 'Eladora Moments',
                'seo_title' => 'Eladora Moments — Barra Creativa para Eventos',
                'seo_description' => 'Personalización en vivo frente a tus invitados para bodas, cumpleaños y eventos corporativos.',
                'eyebrow' => 'ELADORA MOMENTS',
                'subtitle' => 'Experiencias de personalización en vivo para hacer inolvidable tu evento.',
                'image' => '/images/eladora_moments.jpg',
                'division_slug' => 'eladora-moments',
            ],
            [
                'slug' => 'eladora-studio',
                'title' => 'Eladora Studio',
                'seo_title' => 'Eladora Studio — Diseño Digital y Soluciones Creativas',
                'seo_description' => 'Identidad visual, diseño web, invitaciones digitales y consultoría creativa.',
                'eyebrow' => 'ELADORA STUDIO',
                'subtitle' => 'Diseño estratégico, identidad visual y experiencias digitales para marcas y eventos.',
                'image' => '/images/eladora_studio.jpg',
                'division_slug' => 'eladora-studio',
            ],
        ];

        foreach ($divisionPages as $dp) {
            if (Page::where('slug', $dp['slug'])->exists()) {
                continue;
            }

            $blocks = [
                [
                    'id' => 'blk-div-hero-'.Str::random(4),
                    'type' => 'banner',
                    'hidden' => false,
                    'data' => [
                        'title_dark' => $dp['title'],
                        'title_accent' => 'por Eladora',
                        'subtitle' => $dp['subtitle'],
                        'button_label' => 'Cotizar por WhatsApp',
                        'button_href' => 'whatsapp',
                    ],
                    'style' => [
                        'bgGradient' => 'linear-gradient(135deg, #FFFFFF 0%, #FFFDF6 50%, #FFE8B6 100%)',
                        'textAlign' => 'center',
                        'paddingY' => 'lg',
                    ],
                ],
                [
                    'id' => 'blk-div-info-'.Str::random(4),
                    'type' => 'divisions',
                    'hidden' => false,
                    'data' => [
                        'title' => $dp['title'],
                        'subtitle' => $dp['subtitle'],
                        'selected_slugs' => [$dp['division_slug']],
                    ],
                    'style' => ['bgColor' => '#FFFBF4', 'paddingY' => 'md'],
                ],
                [
                    'id' => 'blk-div-proj-'.Str::random(4),
                    'type' => 'projects',
                    'hidden' => false,
                    'data' => [
                        'title' => 'Proyectos recientes',
                        'mode' => 'featured',
                        'limit' => 3,
                    ],
                    'style' => ['bgColor' => '#FFFFFF', 'paddingY' => 'md', 'columns' => 3],
                ],
                [
                    'id' => 'blk-div-faq-'.Str::random(4),
                    'type' => 'faq',
                    'hidden' => false,
                    'data' => [
                        'title' => 'Preguntas frecuentes',
                        'items' => [
                            ['question' => '¿Con cuánto tiempo debo hacer mi pedido?', 'answer' => 'Recomendamos anticipar al menos 2 a 3 semanas para diseño y producción artesanal.'],
                            ['question' => '¿Cómo solicito una cotización personalizada?', 'answer' => 'Escríbenos por WhatsApp o llena nuestro formulario de contacto con tu fecha y cantidad estimada.'],
                        ],
                    ],
                    'style' => ['bgColor' => '#FFFBF4', 'paddingY' => 'md'],
                ],
            ];

            Page::create([
                'title' => $dp['title'],
                'slug' => $dp['slug'],
                'seo_title' => $dp['seo_title'],
                'seo_description' => $dp['seo_description'],
                'content' => [],
                'draft_blocks' => $blocks,
                'published_blocks' => $blocks,
                'is_published' => true,
                'has_unpublished_changes' => false,
                'published_at' => now(),
            ]);
        }
    }

    public static function ensureTemplatesInitialized(): void
    {
        if (! Schema::hasTable('cms_templates') || CmsTemplate::count() > 0) {
            return;
        }

        $starters = [
            [
                'name' => 'Portada Editorial Champagne',
                'type' => 'section',
                'category' => 'Hero y Banners',
                'description' => 'Sección de bienvenida con degradado champagne, título editorial y botón CTA.',
                'payload' => [
                    'id' => 'tpl-hero',
                    'type' => 'banner',
                    'hidden' => false,
                    'data' => [
                        'title_dark' => 'Diseñamos detalles',
                        'title_accent' => 'inolvidables',
                        'subtitle' => 'Papelería fina, experiencias en vivo y diseño estratégico hecho a tu medida.',
                        'button_label' => 'Solicitar cotización',
                        'button_href' => 'whatsapp',
                    ],
                    'style' => [
                        'bgGradient' => 'linear-gradient(135deg, #FFFFFF 0%, #FFFDF6 45%, #FFE8B6 100%)',
                        'textAlign' => 'center',
                        'paddingY' => 'lg',
                    ],
                ],
            ],
            [
                'name' => 'Grid 3 Tarjetas Informativas',
                'type' => 'section',
                'category' => 'Tarjetas e Iconos',
                'description' => 'Tres tarjetas estilizadas con imagen, título, texto y botón.',
                'payload' => [
                    'id' => 'tpl-cards',
                    'type' => 'info_cards',
                    'hidden' => false,
                    'data' => [
                        'title' => 'Nuestras especialidades',
                        'subtitle' => 'Calidad artesanal en cada detalle.',
                        'items' => [
                            ['badge' => 'PRINT', 'title' => 'Papelería Social', 'description' => 'Invitaciones, menús y papelería fina.', 'image' => '/images/eladora_print.jpg', 'button_label' => 'Ver más', 'button_href' => '/eladora-print'],
                            ['badge' => 'MOMENTS', 'title' => 'Barra Creativa', 'description' => 'Personalización en vivo para eventos.', 'image' => '/images/eladora_moments.jpg', 'button_label' => 'Ver más', 'button_href' => '/eladora-moments'],
                            ['badge' => 'STUDIO', 'title' => 'Diseño Digital', 'description' => 'Identidad de marca y soluciones web.', 'image' => '/images/eladora_studio.jpg', 'button_label' => 'Ver más', 'button_href' => '/eladora-studio'],
                        ],
                    ],
                    'style' => ['bgColor' => '#FFFFFF', 'paddingY' => 'md', 'columns' => 3],
                ],
            ],
            [
                'name' => 'Preguntas Frecuentes Acordeón',
                'type' => 'section',
                'category' => 'Interactivos',
                'description' => 'Acordeón interactivo para resolver dudas de clientes.',
                'payload' => [
                    'id' => 'tpl-faq',
                    'type' => 'faq',
                    'hidden' => false,
                    'data' => [
                        'title' => 'Preguntas frecuentes',
                        'items' => [
                            ['question' => '¿Hacen envíos a todo México?', 'answer' => 'Sí, realizamos envíos seguros a toda la República Mexicana desde Mérida, Yucatán.'],
                            ['question' => '¿Cuál es el anticipo para iniciar?', 'answer' => 'Trabajamos con el 50% de anticipo para iniciar diseño y producción.'],
                        ],
                    ],
                    'style' => ['bgColor' => '#FFFBF4', 'paddingY' => 'md'],
                ],
            ],
            [
                'name' => 'Llamado a la Acción WhatsApp',
                'type' => 'section',
                'category' => 'Conversión',
                'description' => 'Banner de cierre con contacto directo a WhatsApp y correo.',
                'payload' => [
                    'id' => 'tpl-cta',
                    'type' => 'banner',
                    'hidden' => false,
                    'data' => [
                        'title_dark' => 'Hagamos algo bonito',
                        'title_accent' => 'en conjunto',
                        'subtitle' => 'Cuéntanos tu idea y la convertimos en realidad.',
                        'button_label' => 'Escribir por WhatsApp',
                        'button_href' => 'whatsapp',
                        'show_email' => true,
                    ],
                    'style' => [
                        'bgGradient' => 'linear-gradient(90deg, #FFFDF8 0%, #FFF4DA 50%, #FFE6B0 100%)',
                        'textAlign' => 'center',
                        'paddingY' => 'md',
                    ],
                ],
            ],
        ];

        foreach ($starters as $tpl) {
            CmsTemplate::create($tpl);
        }
    }

    public static function ensureMediaFoldersInitialized(): void
    {
        if (! Schema::hasTable('cms_media_folders')) {
            return;
        }

        $existingSlugs = CmsMedia::whereNull('folder_id')
            ->whereNotNull('folder')
            ->distinct()
            ->pluck('folder');

        foreach ($existingSlugs as $slugVal) {
            $slug = Str::slug((string) $slugVal) ?: 'general';
            $folder = CmsMediaFolder::where('slug', $slug)->whereNull('parent_id')->first();
            if (! $folder) {
                $prettyName = Str::title(str_replace('-', ' ', $slug));
                $folder = CmsMediaFolder::create([
                    'parent_id' => null,
                    'name' => $prettyName,
                    'slug' => $slug,
                    'sort_order' => 50,
                    'is_system' => false,
                ]);
            }
            CmsMedia::whereNull('folder_id')->where('folder', $slugVal)->update(['folder_id' => $folder->id]);
        }

        foreach (CmsMedia::whereNull('extension')->orWhereNull('original_name')->get() as $m) {
            $updates = [];
            if (! $m->original_name) {
                $updates['original_name'] = $m->filename ?: $m->name;
            }
            if (! $m->extension) {
                $updates['extension'] = strtolower(pathinfo((string) $m->filename, PATHINFO_EXTENSION) ?: 'jpg');
            }
            if (($m->width === null || $m->height === null) && in_array($m->file_type, ['image', 'graphic'], true)) {
                $absPath = str_starts_with((string) $m->disk_path, '/images/')
                    ? public_path(ltrim((string) $m->disk_path, '/'))
                    : storage_path('app/public/'.ltrim((string) $m->disk_path, '/'));
                if (is_file($absPath)) {
                    $info = @getimagesize($absPath);
                    if (is_array($info)) {
                        $updates['width'] = $info[0] ?? null;
                        $updates['height'] = $info[1] ?? null;
                    }
                }
            }
            if (! empty($updates)) {
                $m->update($updates);
            }
        }

        $mainFolders = [
            ['name' => 'Identidad de marca', 'slug' => 'identidad-de-marca', 'sort_order' => 1],
            ['name' => 'Sitio web', 'slug' => 'sitio-web', 'sort_order' => 2],
            ['name' => 'Eladora Print', 'slug' => 'eladora-print', 'sort_order' => 3],
            ['name' => 'Eladora Moments', 'slug' => 'eladora-moments', 'sort_order' => 4],
            ['name' => 'Eladora Studio', 'slug' => 'eladora-studio', 'sort_order' => 5],
            ['name' => 'Productos', 'slug' => 'productos', 'sort_order' => 6],
            ['name' => 'Portafolio', 'slug' => 'portafolio', 'sort_order' => 7],
            ['name' => 'Campañas y promociones', 'slug' => 'campanas-y-promociones', 'sort_order' => 8],
            ['name' => 'Documentos y catálogos', 'slug' => 'documentos-y-catalogos', 'sort_order' => 9],
            ['name' => 'Recursos generales', 'slug' => 'recursos-generales', 'sort_order' => 10],
        ];

        foreach ($mainFolders as $mf) {
            CmsMediaFolder::firstOrCreate(
                ['slug' => $mf['slug'], 'parent_id' => null],
                [
                    'name' => $mf['name'],
                    'sort_order' => $mf['sort_order'],
                    'is_system' => true,
                ]
            );
        }
    }

    public static function defaultConfigs(): array
    {
        $companyName = BusinessSetting::get('company_name', 'Eladora');
        $companyEmail = BusinessSetting::get('company_email', 'eladoraprint@gmail.com');
        $companyPhone = BusinessSetting::get('company_phone', '9993 09 63 60');
        $companyAddress = BusinessSetting::get('company_address', 'Mérida, Yucatán.');
        $companyWebsite = BusinessSetting::get('company_website', 'eladora.com.mx');
        $companyTagline = BusinessSetting::get('company_tagline', 'Taller de Impresión Fina • Diseño • Experiencias');

        return [
            'appearance' => [
                'header_logo_url' => '',
                'footer_logo_url' => '',
                'favicon_url' => '/images/app-icon-192.png',
                'primary_color' => '#C99D44',
                'secondary_color' => '#E5C37C',
                'accent_color' => '#FFE8B6',
                'bg_color' => '#FFFFFF',
                'surface_color' => '#FFFBF4',
                'text_color' => '#1F1B16',
                'muted_text_color' => '#8C6B2C',
                'heading_font' => 'Playfair Display',
                'body_font' => 'Google Sans',
                'button_radius' => 'full',
            ],
            'navigation' => [
                'menu_items' => [
                    ['id' => 'nav-1', 'label' => 'Inicio', 'href' => '/', 'new_tab' => false, 'children' => []],
                    ['id' => 'nav-2', 'label' => 'Servicios', 'href' => '/#servicios', 'new_tab' => false, 'children' => []],
                    ['id' => 'nav-3', 'label' => 'Catálogo', 'href' => '/portfolio', 'new_tab' => false, 'children' => []],
                    ['id' => 'nav-4', 'label' => 'Tienda', 'href' => '/shop', 'new_tab' => false, 'children' => []],
                    ['id' => 'nav-5', 'label' => 'Nosotros', 'href' => '/#nosotros', 'new_tab' => false, 'children' => []],
                    ['id' => 'nav-6', 'label' => 'Contacto', 'href' => '/#contacto', 'new_tab' => false, 'children' => []],
                ],
                'header_cta_label' => 'Tienda',
                'header_cta_href' => '/shop',
                'footer_headline' => '¿Lista para impresionar?',
                'footer_cta_label' => 'Contáctame',
                'footer_links' => [
                    ['label' => 'Catálogo', 'href' => '/portfolio'],
                    ['label' => 'Tienda', 'href' => '/shop'],
                    ['label' => 'Blog', 'href' => '/blog'],
                    ['label' => 'Sobre Mí', 'href' => '/about'],
                ],
                'privacy_label' => 'Aviso de privacidad',
            ],
            'seo' => [
                'default_title' => 'Eladora — Impresión Fina, Experiencias y Diseño',
                'default_description' => 'Un universo creativo donde las ideas toman forma a través del diseño, el papel y las experiencias.',
                'og_image_url' => '/images/eladora_print.jpg',
                'allow_indexing' => true,
                'ga_measurement_id' => '',
                'gtm_container_id' => '',
                'meta_pixel_id' => '',
            ],
            'web_settings' => [
                'company_name' => $companyName,
                'company_email' => $companyEmail,
                'company_phone' => $companyPhone,
                'whatsapp_number' => $companyPhone,
                'company_address' => $companyAddress,
                'company_website' => $companyWebsite,
                'company_tagline' => $companyTagline,
                'business_hours' => 'Lunes a Viernes de 9:00 a 18:00 hrs',
                'instagram_url' => 'https://instagram.com',
                'facebook_url' => 'https://facebook.com',
                'privacy_notice' => 'En Eladora respetamos y protegemos tus datos personales. La información que nos compartes al solicitar cotizaciones, realizar compras o contactarnos se utiliza únicamente para brindarte atención personalizada, dar seguimiento a tus pedidos y coordinar entregas.',
                'terms_notice' => 'Todos los proyectos personalizados requieren anticipo del 50% para iniciar diseño y producción.',
            ],
        ];
    }

    public static function defaultDivisions(): array
    {
        return [
            [
                'slug' => 'eladora-print',
                'name' => 'Eladora Print',
                'subtitle' => 'Papelería social y creativa',
                'intro_text' => 'Papelería fina, impresiones, tarjetas, etiquetas, empaques, detalles y piezas personalizadas.',
                'description' => 'Creamos piezas tangibles con acabados artesanales y materiales seleccionados.',
                'icon_name' => 'Printer',
                'cover_image_url' => '/images/eladora_print.jpg',
                'gallery' => ['/images/eladora_print.jpg'],
                'services_list' => [
                    'Tarjetas de presentación',
                    'Invitaciones impresas',
                    'Etiquetas',
                    'Stickers adhesivos',
                    'Menús',
                    'Gift cards',
                    'Papelería para eventos',
                    'Cake toppers',
                    'Banderín de fiesta',
                    'Empaques',
                    'Detalles personalizados',
                    'Impresión de proyectos especiales',
                ],
                'cta_label' => 'Ver más',
                'cta_url' => '',
                'sort_order' => 1,
                'is_visible' => true,
            ],
            [
                'slug' => 'eladora-studio',
                'name' => 'Eladora Studio',
                'subtitle' => 'Diseño digital y soluciones creativas',
                'intro_text' => 'Diseño para marcas, eventos y proyectos que necesitan una identidad propia.',
                'description' => 'Identidad visual, diseño web y soluciones digitales estratégicas.',
                'icon_name' => 'MonitorSmartphone',
                'cover_image_url' => '/images/eladora_studio.jpg',
                'gallery' => ['/images/eladora_studio.jpg'],
                'services_list' => [
                    'Diseño digital',
                    'Diseño web',
                    'Diseño estratégico',
                    'Invitaciones digitales',
                    'Soluciones para eventos',
                    'Consultoría creativa',
                ],
                'cta_label' => 'Ver más',
                'cta_url' => '',
                'sort_order' => 2,
                'is_visible' => true,
            ],
            [
                'slug' => 'eladora-moments',
                'name' => 'Eladora Moments',
                'subtitle' => 'Barra creativa para eventos',
                'intro_text' => 'Personalización que sucede frente a tus invitados.',
                'description' => 'Experiencias en vivo para bodas, cumpleaños y eventos corporativos.',
                'icon_name' => 'Store',
                'cover_image_url' => '/images/eladora_moments.jpg',
                'gallery' => ['/images/eladora_moments.jpg'],
                'services_list' => [
                    'Barra Tiny: Una pequeña experiencia de personalización',
                    'Barra Signature: Nuestra experiencia esencial',
                    'Barra Boutique: Una experiencia completamente personalizada',
                ],
                'cta_label' => 'Ver más',
                'cta_url' => '',
                'sort_order' => 3,
                'is_visible' => true,
            ],
        ];
    }

    public static function defaultHomeBlocks(): array
    {
        return [
            [
                'id' => 'blk-hero',
                'type' => 'hero',
                'hidden' => false,
                'data' => [
                    'title_prefix' => 'Imprimimos',
                    'title_italic_1' => 'tus ideas.',
                    'title_mid' => 'Creamos',
                    'title_italic_2' => 'experiencias.',
                    'title_end' => 'Diseñamos',
                    'title_italic_3' => 'soluciones.',
                    'subtitle' => 'Un universo creativo donde las ideas toman forma a través del diseño, el papel y las experiencias.',
                    'button_label' => 'Ver más',
                    'button_href' => '#universo',
                    'show_crown' => true,
                ],
                'style' => [
                    'bgGradient' => 'linear-gradient(135deg, #FFFFFF 0%, #FFFDF6 45%, #FFE8B6 100%)',
                    'textAlign' => 'center',
                    'paddingY' => 'lg',
                ],
            ],
            [
                'id' => 'blk-universes',
                'type' => 'universes',
                'hidden' => false,
                'data' => [
                    'anchor' => 'universo',
                    'eyebrow' => 'CONOCE UN POCO MÁS',
                    'title_italic' => 'Universo',
                    'title_bold' => 'Eladora',
                    'description' => 'Eladora nace como un universo creativo integrado por tres pilares pensados para acompañarte en cada etapa: papelería fina e impresión boutique, barras creativas en vivo para tus eventos y diseño digital estratégico para tu marca.',
                    'cards' => [
                        ['eyebrow' => 'ELADORA PRINT', 'image' => '/images/eladora_print.jpg', 'href' => '#servicio-print'],
                        ['eyebrow' => 'ELADORA MOMENTS', 'image' => '/images/eladora_moments.jpg', 'href' => '#servicio-moments'],
                        ['eyebrow' => 'ELADORA STUDIO', 'image' => '/images/eladora_studio.jpg', 'href' => '#servicio-studio'],
                    ],
                ],
                'style' => ['bgColor' => '#FFFFFF', 'paddingY' => 'lg'],
            ],
            [
                'id' => 'blk-process',
                'type' => 'process',
                'hidden' => false,
                'data' => [
                    'anchor' => 'proceso',
                    'eyebrow' => 'NUESTRO PROCESO',
                    'title_italic' => '¿Cómo',
                    'title_bold' => 'trabajamos?',
                    'steps' => [
                        ['title' => 'Elige', 'description' => 'Explora nuestros productos y servicios.'],
                        ['title' => 'Cuéntanos', 'description' => 'Selecciona lo que necesitas o contáctanos para desarrollar algo personalizado.'],
                        ['title' => 'Creamos', 'description' => 'Diseñamos, producimos y preparamos tu pedido.'],
                        ['title' => 'Recibe', 'description' => 'Recoge, recibe o disfruta tu pedido en tu evento.'],
                    ],
                ],
                'style' => ['bgColor' => '#FFFFFF', 'paddingY' => 'md'],
            ],
            [
                'id' => 'blk-cta-1',
                'type' => 'banner',
                'hidden' => false,
                'data' => [
                    'title_dark' => '¿Tienes algo diferente',
                    'title_accent' => 'en mente?',
                    'subtitle' => 'Cuéntanos tu idea. En Eladora también creamos proyectos a medida.',
                    'button_label' => 'Escríbenos',
                    'button_href' => 'whatsapp',
                ],
                'style' => [
                    'bgGradient' => 'linear-gradient(90deg, #FFFDF8 0%, #FFF4DA 50%, #FFE6B0 100%)',
                    'textAlign' => 'center',
                    'paddingY' => 'md',
                ],
            ],
            [
                'id' => 'blk-founder',
                'type' => 'founder',
                'hidden' => false,
                'data' => [
                    'anchor' => 'nosotros',
                    'name_italic' => 'Daniela',
                    'name_bold' => 'Eloísa',
                    'role' => 'Diseñadora gráfica y mente creativa',
                    'paragraph_1' => '¡Hola! Soy la creadora y fundadora del universo Eladora, soy una apasionada por el diseño y la textura de lo tangible. En un mundo digital, el papel sigue teniendo el poder de crear conexiones genuinas.',
                    'paragraph_2' => 'Mi enfoque es artesanal y detallista. Cada proyecto que pasa por mis manos es tratado como una obra única. Desde papelería fina hasta empaques que enamoran desde el primer vistazo.',
                    'image' => '/images/daniela_eloisa_portrait.jpg',
                ],
                'style' => ['bgColor' => '#FFFBF4', 'paddingY' => 'lg'],
            ],
            [
                'id' => 'blk-divisions',
                'type' => 'divisions',
                'hidden' => false,
                'data' => [
                    'anchor' => 'servicios',
                    'title' => 'Servicios',
                    'subtitle' => 'Tres universos. Una misma intención: crear cosas que se sientan especiales.',
                ],
                'style' => ['bgColor' => '#FFFBF4', 'paddingY' => 'md'],
            ],
            [
                'id' => 'blk-cta-2',
                'type' => 'banner',
                'hidden' => false,
                'data' => [
                    'anchor' => 'contacto',
                    'title_dark' => 'Hagamos algo bonito',
                    'title_accent' => 'en conjunto',
                    'subtitle' => '¿Tienes un proyecto en mente? Cuéntanos qué necesitas y encontraremos la mejor forma de hacerlo realidad.',
                    'button_label' => 'Contacto',
                    'button_href' => 'whatsapp',
                    'show_email' => true,
                ],
                'style' => [
                    'bgGradient' => 'linear-gradient(90deg, #FFFDF8 0%, #FFF4DA 50%, #FFE6B0 100%)',
                    'textAlign' => 'center',
                    'paddingY' => 'md',
                ],
            ],
        ];
    }

    public static function getPublicPayload(): array
    {
        if (! Schema::hasTable('cms_configs')) {
            return [];
        }

        self::ensureInitialized();

        $configs = CmsConfig::all()->keyBy('section');
        $defaults = self::defaultConfigs();

        $now = now();
        $activeBanners = Schema::hasTable('cms_banners')
            ? CmsBanner::where('is_active', true)
                ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', $now))
                ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>=', $now))
                ->orderBy('sort_order')
                ->get()
            : collect();

        return [
            'appearance' => $configs->get('appearance')?->published_data ?? $defaults['appearance'],
            'navigation' => $configs->get('navigation')?->published_data ?? $defaults['navigation'],
            'seo' => $configs->get('seo')?->published_data ?? $defaults['seo'],
            'web_settings' => $configs->get('web_settings')?->published_data ?? $defaults['web_settings'],
            'active_banners' => $activeBanners,
        ];
    }

    public static function syncBusinessSettingsFromWebSettings(array $data): void
    {
        $map = [
            'company_name',
            'company_email',
            'company_phone',
            'company_address',
            'company_website',
            'company_tagline',
        ];

        foreach ($map as $key) {
            if (array_key_exists($key, $data) && is_string($data[$key])) {
                BusinessSetting::set($key, $data[$key], 'general', 'string');
            }
        }
    }
}
