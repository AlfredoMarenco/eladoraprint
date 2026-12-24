<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BusinessSetting;
use App\Models\Category;
use App\Models\Client;
use App\Models\Opportunity;
use App\Models\Order;
use App\Models\Page;
use App\Models\Post;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Service;
use App\Models\Testimonial;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class CmsController extends Controller
{
    public function overview(): Response
    {
        $pagesTotal = Page::count();
        $pagesPublished = Page::where('is_published', true)->count();

        $projectsTotal = Project::count();
        $projectsPublished = Project::where('is_published', true)->count();

        $productsTotal = Product::count();
        $productsActive = Product::where('is_active', true)->count();

        return Inertia::render('admin/cms/overview', [
            'stats' => [
                'pages_total' => $pagesTotal,
                'pages_published' => $pagesPublished,
                'pages_draft' => max(0, $pagesTotal - $pagesPublished),
                'projects_total' => $projectsTotal,
                'projects_published' => $projectsPublished,
                'products_total' => $productsTotal,
                'products_active' => $productsActive,
                'categories_total' => Category::count(),
                'posts_total' => Post::count(),
                'posts_published' => Post::where('is_published', true)->count(),
                'orders_total' => Order::count(),
                'testimonials_total' => Testimonial::count(),
            ],
            'recent_pages' => Page::select('id', 'title', 'slug', 'is_published', 'updated_at')
                ->latest('updated_at')
                ->take(6)
                ->get(),
        ]);
    }

    public function appearance(): Response
    {
        $docLogo = BusinessSetting::get('company_logo_path', '');
        $panelLogo = BusinessSetting::get('panel_logo_path', '');

        return Inertia::render('admin/cms/appearance', [
            'identity' => [
                'company_name' => BusinessSetting::get('company_name', 'Eladora'),
                'company_tagline' => BusinessSetting::get('company_tagline', 'Taller de Impresión Fina • Diseño • Experiencias'),
                'document_logo_url' => ($docLogo && Storage::disk('public')->exists($docLogo))
                    ? '/storage/'.ltrim($docLogo, '/')
                    : '/images/logo.png',
                'panel_logo_url' => ($panelLogo && Storage::disk('public')->exists($panelLogo))
                    ? '/storage/'.ltrim($panelLogo, '/')
                    : '/images/logo.png',
                'has_custom_document_logo' => (bool) ($docLogo && Storage::disk('public')->exists($docLogo)),
                'has_custom_panel_logo' => (bool) ($panelLogo && Storage::disk('public')->exists($panelLogo)),
            ],
        ]);
    }

    public function navigation(): Response
    {
        return Inertia::render('admin/cms/navigation', [
            'published_pages_count' => Page::where('is_published', true)->count(),
            'active_routes' => [
                ['label' => 'Inicio', 'href' => '/', 'location' => 'Navbar y Hero'],
                ['label' => 'Servicios', 'href' => '/#servicios', 'location' => 'Navbar y Sección Servicios'],
                ['label' => 'Catálogo', 'href' => '/portfolio', 'location' => 'Navbar y Footer'],
                ['label' => 'Tienda', 'href' => '/shop', 'location' => 'Navbar, Botón CTA y Footer'],
                ['label' => 'Nosotros', 'href' => '/#nosotros', 'location' => 'Navbar (Sección Fundadora)'],
                ['label' => 'Contacto', 'href' => '/#contacto', 'location' => 'Navbar y Footer'],
                ['label' => 'Blog', 'href' => '/blog', 'location' => 'Footer'],
                ['label' => 'Sobre Mí', 'href' => '/about', 'location' => 'Footer'],
            ],
        ]);
    }

    public function media(): Response
    {
        return Inertia::render('admin/cms/media', [
            'media_stats' => [
                'project_images' => ProjectImage::count(),
                'product_images' => ProductImage::count(),
                'projects_with_cover' => Project::whereNotNull('cover_image')->where('cover_image', '!=', '')->count(),
            ],
        ]);
    }

    public function divisions(): Response
    {
        return Inertia::render('admin/cms/divisions', [
            'services_count' => Service::count(),
        ]);
    }

    public function banners(): Response
    {
        return Inertia::render('admin/cms/banners');
    }

    public function forms(): Response
    {
        return Inertia::render('admin/cms/forms', [
            'crm_reference' => [
                'clients_count' => Client::count(),
                'opportunities_count' => Opportunity::count(),
            ],
        ]);
    }

    public function seo(): Response
    {
        $pages = Page::select('id', 'title', 'slug', 'seo_description', 'is_published')
            ->latest('updated_at')
            ->get();

        $withSeo = $pages->filter(fn (Page $p) => filled($p->seo_description))->count();

        return Inertia::render('admin/cms/seo', [
            'pages' => $pages,
            'seo_stats' => [
                'total_pages' => $pages->count(),
                'with_description' => $withSeo,
                'without_description' => max(0, $pages->count() - $withSeo),
            ],
        ]);
    }

    public function settings(): Response
    {
        return Inertia::render('admin/cms/settings', [
            'web_settings' => [
                'company_name' => BusinessSetting::get('company_name', 'Eladora'),
                'company_email' => BusinessSetting::get('company_email', 'eladoraprint@gmail.com'),
                'company_phone' => BusinessSetting::get('company_phone', '9993 09 63 60'),
                'company_address' => BusinessSetting::get('company_address', 'Mérida, Yucatán.'),
                'company_website' => BusinessSetting::get('company_website', 'eladora.com.mx'),
                'company_tagline' => BusinessSetting::get('company_tagline', 'Taller de Impresión Fina • Diseño • Experiencias'),
            ],
        ]);
    }
}
