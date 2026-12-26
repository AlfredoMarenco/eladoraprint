<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\QaFeedbackBotController;
use App\Models\CmsConfig;
use App\Models\CmsDivision;
use App\Models\CmsForm;
use App\Models\Page;
use App\Models\Post;
use App\Models\Product;
use App\Models\Project;
use App\Models\Testimonial;
use App\Services\CmsBootstrapService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Inertia\Inertia;

class PublicController extends Controller
{
    public function home(Request $request)
    {
        CmsBootstrapService::ensureInitialized();

        $isPreview = $request->boolean('preview') && QaFeedbackBotController::resolveReviewerFromRequest($request) !== null;
        $page = Page::where('slug', 'home')->first();

        if (! $page) {
            $page = new Page([
                'title' => 'Inicio',
                'slug' => 'home',
                'content' => [],
                'draft_blocks' => CmsBootstrapService::defaultHomeBlocks(),
                'published_blocks' => CmsBootstrapService::defaultHomeBlocks(),
                'is_published' => true,
            ]);
        }

        $blocks = $isPreview
            ? ($page->draft_blocks ?: $page->published_blocks ?: CmsBootstrapService::defaultHomeBlocks())
            : ($page->published_blocks ?: $page->draft_blocks ?: CmsBootstrapService::defaultHomeBlocks());

        return Inertia::render('public/home', [
            'page' => $page,
            'blocks' => $blocks,
            'isPreview' => $isPreview,
            ...$this->sharedCatalogProps(),
        ]);
    }

    public function portfolio()
    {
        $projects = Project::with('category')
            ->where('is_published', true)
            ->orderByDesc('is_featured')
            ->latest()
            ->paginate(12);

        return Inertia::render('public/portfolio/index', [
            'projects' => $projects,
        ]);
    }

    public function project($slug)
    {
        $project = Project::with(['category', 'images', 'tags'])
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        return Inertia::render('public/portfolio/show', [
            'project' => $project,
        ]);
    }

    public function blog()
    {
        $posts = Post::where('is_published', true)
            ->latest('published_at')
            ->paginate(9);

        return Inertia::render('public/blog/index', [
            'posts' => $posts,
        ]);
    }

    public function post($slug)
    {
        $post = Post::where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        return Inertia::render('public/blog/show', [
            'post' => $post,
        ]);
    }

    public function about(Request $request)
    {
        CmsBootstrapService::ensureInitialized();
        $isPreview = $request->boolean('preview') && QaFeedbackBotController::resolveReviewerFromRequest($request) !== null;
        $page = Page::where('slug', 'about')->first();

        if (! $page) {
            return Inertia::render('public/about');
        }

        $blocks = $isPreview
            ? ($page->draft_blocks ?: $page->published_blocks ?: [])
            : ($page->published_blocks ?: $page->draft_blocks ?: []);

        return Inertia::render('public/page', [
            'page' => $page,
            'blocks' => $blocks,
            'isPreview' => $isPreview,
            ...$this->sharedCatalogProps(),
        ]);
    }

    public function page(Request $request, string $slug)
    {
        $isPreview = $request->boolean('preview') && QaFeedbackBotController::resolveReviewerFromRequest($request) !== null;

        $query = Page::where('slug', $slug);
        if (! $isPreview) {
            $query->where('is_published', true);
        }

        $page = $query->firstOrFail();
        $blocks = $isPreview
            ? ($page->draft_blocks ?: $page->published_blocks ?: [])
            : ($page->published_blocks ?: $page->draft_blocks ?: []);

        return Inertia::render('public/page', [
            'page' => $page,
            'blocks' => $blocks,
            'isPreview' => $isPreview,
            ...$this->sharedCatalogProps(),
        ]);
    }

    public function sitemap(): Response
    {
        $baseUrl = rtrim(config('app.url', 'https://eladora.com.mx'), '/');
        $urls = [
            ['loc' => $baseUrl.'/', 'priority' => '1.0'],
            ['loc' => $baseUrl.'/portfolio', 'priority' => '0.8'],
            ['loc' => $baseUrl.'/shop', 'priority' => '0.9'],
            ['loc' => $baseUrl.'/blog', 'priority' => '0.7'],
            ['loc' => $baseUrl.'/about', 'priority' => '0.7'],
        ];

        foreach (Page::where('is_published', true)->where('noindex', false)->where('slug', '!=', 'home')->get(['slug', 'updated_at']) as $p) {
            $urls[] = ['loc' => $baseUrl.'/'.$p->slug, 'lastmod' => optional($p->updated_at)->toAtomString(), 'priority' => '0.7'];
        }
        foreach (Project::where('is_published', true)->get(['slug', 'updated_at']) as $proj) {
            $urls[] = ['loc' => $baseUrl.'/portfolio/'.$proj->slug, 'lastmod' => optional($proj->updated_at)->toAtomString(), 'priority' => '0.7'];
        }
        foreach (Product::where('is_active', true)->get(['slug', 'updated_at']) as $prod) {
            $urls[] = ['loc' => $baseUrl.'/shop/'.$prod->slug, 'lastmod' => optional($prod->updated_at)->toAtomString(), 'priority' => '0.8'];
        }

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach ($urls as $u) {
            $xml .= "  <url>\n";
            $xml .= '    <loc>'.e($u['loc'])."</loc>\n";
            if (! empty($u['lastmod'])) {
                $xml .= '    <lastmod>'.e($u['lastmod'])."</lastmod>\n";
            }
            $xml .= '    <priority>'.($u['priority'] ?? '0.6')."</priority>\n";
            $xml .= "  </url>\n";
        }
        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=utf-8']);
    }

    public function robots(): Response
    {
        $seo = CmsConfig::where('section', 'seo')->first()?->published_data ?? [];
        $allow = $seo['allow_indexing'] ?? true;
        $baseUrl = rtrim(config('app.url', 'https://eladora.com.mx'), '/');

        $content = $allow
            ? "User-agent: *\nDisallow: /admin\nSitemap: {$baseUrl}/sitemap.xml\n"
            : "User-agent: *\nDisallow: /\n";

        return response($content, 200, ['Content-Type' => 'text/plain; charset=utf-8']);
    }

    private function sharedCatalogProps(): array
    {
        return [
            'divisions' => CmsDivision::where('is_visible', true)->orderBy('sort_order')->get(),
            'featured_projects' => Project::with('category')
                ->where('is_published', true)
                ->orderByDesc('is_featured')
                ->latest()
                ->take(50)
                ->get(),
            'featured_products' => Product::with('images')
                ->where('is_active', true)
                ->orderByDesc('is_featured')
                ->latest()
                ->take(50)
                ->get(),
            'testimonials' => Testimonial::latest()->take(20)->get(),
            'forms' => CmsForm::where('is_active', true)->get(),
        ];
    }
}
