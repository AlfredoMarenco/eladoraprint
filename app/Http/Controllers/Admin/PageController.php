<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CmsDivision;
use App\Models\CmsForm;
use App\Models\Page;
use App\Models\Product;
use App\Models\Project;
use App\Models\Testimonial;
use App\Services\CmsBootstrapService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function index(): Response
    {
        CmsBootstrapService::ensureInitialized();
        $pages = Page::latest('updated_at')->paginate(20);

        return Inertia::render('admin/pages/index', [
            'pages' => $pages,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/pages/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:pages,slug',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'is_published' => 'boolean',
        ]);

        $slug = Str::slug($validated['slug'] ?: $validated['title']);
        $base = $slug;
        $i = 1;
        while (Page::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        $defaultBlocks = [
            [
                'id' => 'blk-'.Str::random(6),
                'type' => 'heading',
                'hidden' => false,
                'data' => [
                    'text' => $validated['title'],
                    'level' => 'h1',
                ],
                'style' => ['textAlign' => 'center', 'paddingY' => 'md'],
            ],
        ];

        $page = Page::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'seo_title' => $validated['seo_title'] ?? $validated['title'],
            'seo_description' => $validated['seo_description'] ?? null,
            'content' => [],
            'draft_blocks' => $defaultBlocks,
            'published_blocks' => $request->boolean('is_published') ? $defaultBlocks : [],
            'is_published' => $request->boolean('is_published'),
            'has_unpublished_changes' => ! $request->boolean('is_published'),
            'published_at' => $request->boolean('is_published') ? now() : null,
        ]);

        return redirect()->route('admin.pages.edit', $page)->with('success', 'Página creada. Ya puedes diseñarla en el constructor.');
    }

    public function edit(Page $page): Response
    {
        CmsBootstrapService::ensureInitialized();

        return Inertia::render('admin/pages/edit', [
            'page' => $page,
            'divisions' => CmsDivision::where('is_visible', true)->orderBy('sort_order')->get(),
            'projects' => Project::where('is_published', true)->orderByDesc('is_featured')->latest()->take(6)->get(),
            'products' => Product::with('images')->where('is_active', true)->orderByDesc('is_featured')->latest()->take(6)->get(),
            'testimonials' => Testimonial::latest()->take(6)->get(),
            'forms' => CmsForm::where('is_active', true)->get(['id', 'name', 'slug', 'fields', 'submit_label', 'confirmation_message']),
        ]);
    }

    public function update(Request $request, Page $page): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:pages,slug,'.$page->id,
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'og_image_url' => 'nullable|string|max:500',
            'noindex' => 'boolean',
            'is_published' => 'boolean',
            'draft_blocks' => 'nullable|array',
            'publish_now' => 'boolean',
        ]);

        $slug = $page->slug === 'home'
            ? 'home'
            : (Str::slug($validated['slug'] ?: $validated['title']) ?: $page->slug);

        $blocks = $request->has('draft_blocks')
            ? ($validated['draft_blocks'] ?? [])
            : ($page->draft_blocks ?? []);

        $publishNow = $request->boolean('publish_now');

        $updateData = [
            'title' => $validated['title'],
            'slug' => $slug,
            'seo_title' => $validated['seo_title'] ?? null,
            'seo_description' => $validated['seo_description'] ?? null,
            'og_image_url' => $validated['og_image_url'] ?? null,
            'noindex' => $request->boolean('noindex'),
            'draft_blocks' => $blocks,
        ];

        if ($publishNow) {
            $updateData['published_blocks'] = $blocks;
            $updateData['is_published'] = true;
            $updateData['has_unpublished_changes'] = false;
            $updateData['published_at'] = now();
        } else {
            if ($request->has('is_published')) {
                $updateData['is_published'] = $request->boolean('is_published');
            }
            $updateData['has_unpublished_changes'] = true;
        }

        $page->update($updateData);

        return back()->with('success', $publishNow ? 'Página publicada correctamente.' : 'Borrador guardado.');
    }

    public function publish(Page $page): RedirectResponse
    {
        $blocks = $page->draft_blocks ?: $page->published_blocks ?: [];
        $page->update([
            'published_blocks' => $blocks,
            'is_published' => true,
            'has_unpublished_changes' => false,
            'published_at' => now(),
        ]);

        return back()->with('success', "Página '{$page->title}' publicada en el sitio.");
    }

    public function togglePublish(Page $page): RedirectResponse
    {
        if ($page->slug === 'home' && $page->is_published) {
            return back()->with('error', 'La página principal Inicio no puede despublicarse.');
        }

        $next = ! $page->is_published;
        $page->update([
            'is_published' => $next,
            'published_at' => $next ? ($page->published_at ?? now()) : $page->published_at,
        ]);

        return back()->with('success', $next ? 'Página publicada.' : 'Página movida a borrador.');
    }

    public function duplicate(Page $page): RedirectResponse
    {
        $baseSlug = Str::slug($page->slug.'-copia');
        $slug = $baseSlug;
        $i = 1;
        while (Page::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        $copy = Page::create([
            'title' => $page->title.' (Copia)',
            'slug' => $slug,
            'seo_title' => $page->seo_title,
            'seo_description' => $page->seo_description,
            'og_image_url' => $page->og_image_url,
            'content' => $page->content ?? [],
            'draft_blocks' => $page->draft_blocks ?? $page->published_blocks ?? [],
            'published_blocks' => [],
            'is_published' => false,
            'has_unpublished_changes' => true,
        ]);

        return redirect()->route('admin.pages.edit', $copy)->with('success', 'Página duplicada como borrador.');
    }

    public function destroy(Page $page): RedirectResponse
    {
        if ($page->slug === 'home') {
            return redirect()->route('admin.pages.index')->with('error', 'La página principal Inicio no se puede eliminar.');
        }

        $page->delete();

        return redirect()->route('admin.pages.index')->with('success', 'Página eliminada.');
    }
}
