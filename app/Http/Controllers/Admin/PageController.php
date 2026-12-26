<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CmsDivision;
use App\Models\CmsForm;
use App\Models\CmsPageVersion;
use App\Models\CmsTemplate;
use App\Models\Page;
use App\Models\Product;
use App\Models\Project;
use App\Models\Testimonial;
use App\Services\CmsBootstrapService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function index(): Response
    {
        CmsBootstrapService::ensureInitialized();
        $pages = Page::latest('updated_at')->paginate(30);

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
        $base = $slug ?: 'pagina';
        $slug = $base;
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
                    'eyebrow' => 'ELADORA',
                    'text' => $validated['title'],
                    'subtitle' => $validated['seo_description'] ?? '',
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

        $this->recordVersion(
            $page,
            $request->boolean('is_published') ? 'Creación y publicación' : 'Creación inicial',
            $defaultBlocks,
            $request->boolean('is_published'),
            $request->user()?->id
        );

        return redirect()->route('admin.pages.edit', $page)->with('success', 'Página creada. Ya puedes diseñarla en el constructor.');
    }

    public function edit(Page $page): Response
    {
        CmsBootstrapService::ensureInitialized();

        $templates = Schema::hasTable('cms_templates')
            ? CmsTemplate::latest('id')->get()
            : collect();

        $versions = Schema::hasTable('cms_page_versions')
            ? $page->versions()->take(25)->get(['id', 'version_label', 'is_published_snapshot', 'meta', 'created_at'])
            : collect();

        return Inertia::render('admin/pages/edit', [
            'page' => $page,
            'all_pages' => Page::orderBy('title')->get(['id', 'title', 'slug', 'is_published', 'has_unpublished_changes']),
            'divisions' => CmsDivision::where('is_visible', true)->orderBy('sort_order')->get(),
            'projects' => Project::with('category')->where('is_published', true)->orderByDesc('is_featured')->latest()->take(50)->get(),
            'products' => Product::with('images')->where('is_active', true)->orderByDesc('is_featured')->latest()->take(50)->get(),
            'testimonials' => Testimonial::latest()->take(20)->get(),
            'forms' => CmsForm::where('is_active', true)->get(['id', 'name', 'slug', 'fields', 'submit_label', 'confirmation_message']),
            'templates' => $templates,
            'versions' => $versions,
        ]);
    }

    public function update(Request $request, Page $page): RedirectResponse|JsonResponse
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
            ? $this->sanitizeBlocks($validated['draft_blocks'] ?? [])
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

        $this->recordVersion(
            $page,
            $publishNow ? 'Publicación en vivo' : 'Borrador guardado',
            $blocks,
            $publishNow,
            $request->user()?->id
        );

        if ($request->expectsJson()) {
            return response()->json([
                'ok' => true,
                'message' => $publishNow ? 'Página publicada correctamente.' : 'Borrador guardado.',
                'saved_at' => now()->toIso8601String(),
                'page' => $page->fresh(),
                'versions' => Schema::hasTable('cms_page_versions')
                    ? $page->versions()->take(25)->get(['id', 'version_label', 'is_published_snapshot', 'meta', 'created_at'])
                    : [],
            ]);
        }

        return back()->with('success', $publishNow ? 'Página publicada correctamente.' : 'Borrador guardado.');
    }

    public function autosave(Request $request, Page $page): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'og_image_url' => 'nullable|string|max:500',
            'noindex' => 'nullable|boolean',
            'draft_blocks' => 'required|array',
        ]);

        $blocks = $this->sanitizeBlocks($validated['draft_blocks']);

        $page->update([
            'title' => $validated['title'] ?: $page->title,
            'seo_title' => $validated['seo_title'] ?? $page->seo_title,
            'seo_description' => $validated['seo_description'] ?? $page->seo_description,
            'og_image_url' => $validated['og_image_url'] ?? $page->og_image_url,
            'noindex' => array_key_exists('noindex', $validated) ? (bool) $validated['noindex'] : $page->noindex,
            'draft_blocks' => $blocks,
            'has_unpublished_changes' => true,
        ]);

        if (Schema::hasTable('cms_page_versions')) {
            $latest = $page->versions()->first();
            $meta = [
                'title' => $page->title,
                'slug' => $page->slug,
                'seo_title' => $page->seo_title,
                'seo_description' => $page->seo_description,
                'og_image_url' => $page->og_image_url,
                'noindex' => (bool) $page->noindex,
            ];

            if ($latest && $latest->version_label === 'Autoguardado' && $latest->created_at?->gt(now()->subMinutes(5))) {
                $latest->update([
                    'blocks' => $blocks,
                    'meta' => $meta,
                ]);
            } else {
                $this->recordVersion($page, 'Autoguardado', $blocks, false, $request->user()?->id);
            }
        }

        return response()->json([
            'ok' => true,
            'saved_at' => now()->toIso8601String(),
            'versions' => Schema::hasTable('cms_page_versions')
                ? $page->versions()->take(25)->get(['id', 'version_label', 'is_published_snapshot', 'meta', 'created_at'])
                : [],
        ]);
    }

    public function restoreVersion(Request $request, Page $page, CmsPageVersion $version): JsonResponse|RedirectResponse
    {
        abort_unless($version->page_id === $page->id, 404);

        // Respaldo preventivo del estado actual antes de restaurar
        $currentBlocks = $page->draft_blocks ?? $page->published_blocks ?? [];
        $this->recordVersion($page, 'Respaldo previo a restauración', $currentBlocks, false, $request->user()?->id);

        $restoredBlocks = $this->sanitizeBlocks($version->blocks ?? []);
        $meta = $version->meta ?? [];

        $page->update([
            'draft_blocks' => $restoredBlocks,
            'seo_title' => $meta['seo_title'] ?? $page->seo_title,
            'seo_description' => $meta['seo_description'] ?? $page->seo_description,
            'og_image_url' => $meta['og_image_url'] ?? $page->og_image_url,
            'has_unpublished_changes' => true,
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'ok' => true,
                'blocks' => $restoredBlocks,
                'meta' => $meta,
                'versions' => $page->versions()->take(25)->get(['id', 'version_label', 'is_published_snapshot', 'meta', 'created_at']),
            ]);
        }

        return back()->with('success', 'Versión restaurada en el borrador.');
    }

    public function storeTemplate(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:160',
            'type' => 'required|in:section,page',
            'category' => 'nullable|string|max:100',
            'description' => 'nullable|string|max:300',
            'payload' => 'required|array',
        ]);

        $payload = $validated['type'] === 'page'
            ? $this->sanitizeBlocks($validated['payload'])
            : ($this->sanitizeBlocks([$validated['payload']])[0] ?? $validated['payload']);

        $template = CmsTemplate::create([
            'name' => $validated['name'],
            'type' => $validated['type'],
            'category' => $validated['category'] ?: 'Mis plantillas',
            'description' => $validated['description'] ?? null,
            'payload' => $payload,
            'created_by' => $request->user()?->id,
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'ok' => true,
                'template' => $template,
                'templates' => CmsTemplate::latest('id')->get(),
            ]);
        }

        return back()->with('success', "Plantilla '{$template->name}' guardada.");
    }

    public function destroyTemplate(Request $request, CmsTemplate $template): JsonResponse|RedirectResponse
    {
        $template->delete();

        if ($request->expectsJson()) {
            return response()->json([
                'ok' => true,
                'templates' => CmsTemplate::latest('id')->get(),
            ]);
        }

        return back()->with('success', 'Plantilla eliminada.');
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

        $this->recordVersion($page, 'Publicación en vivo', $blocks, true, auth()->id());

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

        $blocks = $page->draft_blocks ?? $page->published_blocks ?? [];

        $copy = Page::create([
            'title' => $page->title.' (Copia)',
            'slug' => $slug,
            'seo_title' => $page->seo_title,
            'seo_description' => $page->seo_description,
            'og_image_url' => $page->og_image_url,
            'content' => $page->content ?? [],
            'draft_blocks' => $blocks,
            'published_blocks' => [],
            'is_published' => false,
            'has_unpublished_changes' => true,
        ]);

        $this->recordVersion($copy, 'Duplicada desde '.$page->title, $blocks, false, auth()->id());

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

    /**
     * Sanitiza bloques custom_html y richtext de forma recursiva (incluyendo columnas anidadas).
     */
    private function sanitizeBlocks(array $blocks): array
    {
        foreach ($blocks as $idx => $block) {
            if (! is_array($block)) {
                continue;
            }

            $type = $block['type'] ?? '';
            if (in_array($type, ['custom_html', 'richtext'], true)) {
                if (isset($block['data']['html']) && is_string($block['data']['html'])) {
                    $blocks[$idx]['data']['html'] = $this->sanitizeHtmlString($block['data']['html']);
                }
            }

            if ($type === 'section' && isset($block['data']['columns_data']) && is_array($block['data']['columns_data'])) {
                foreach ($block['data']['columns_data'] as $colIdx => $col) {
                    if (isset($col['blocks']) && is_array($col['blocks'])) {
                        $blocks[$idx]['data']['columns_data'][$colIdx]['blocks'] = $this->sanitizeBlocks($col['blocks']);
                    }
                }
            }
        }

        return array_values($blocks);
    }

    private function sanitizeHtmlString(string $html): string
    {
        // Eliminar etiquetas ejecutables peligrosas y atributos inline on*
        $clean = preg_replace('/<script\b[^>]*>(.*?)<\/script>/is', '', $html) ?? $html;
        $clean = preg_replace('/<(object|embed|applet)\b[^>]*>(.*?)<\/\1>/is', '', $clean) ?? $clean;
        $clean = preg_replace('/\s+on[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $clean) ?? $clean;
        $clean = preg_replace('/javascript\s*:/i', '', $clean) ?? $clean;

        return $clean;
    }

    private function recordVersion(Page $page, string $label, array $blocks, bool $isPublishedSnapshot, ?int $userId): void
    {
        if (! Schema::hasTable('cms_page_versions')) {
            return;
        }

        CmsPageVersion::create([
            'page_id' => $page->id,
            'version_label' => $label,
            'blocks' => $blocks,
            'meta' => [
                'title' => $page->title,
                'slug' => $page->slug,
                'seo_title' => $page->seo_title,
                'seo_description' => $page->seo_description,
                'og_image_url' => $page->og_image_url,
                'noindex' => (bool) $page->noindex,
            ],
            'is_published_snapshot' => $isPublishedSnapshot,
            'created_by' => $userId,
        ]);

        // Conservar las últimas 30 versiones por página
        $keepIds = CmsPageVersion::where('page_id', $page->id)
            ->latest('id')
            ->take(30)
            ->pluck('id');

        if ($keepIds->count() >= 30) {
            CmsPageVersion::where('page_id', $page->id)
                ->whereNotIn('id', $keepIds)
                ->delete();
        }
    }
}
