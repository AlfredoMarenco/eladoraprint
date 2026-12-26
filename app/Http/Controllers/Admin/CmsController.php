<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Client;
use App\Models\CmsBanner;
use App\Models\CmsConfig;
use App\Models\CmsDivision;
use App\Models\CmsForm;
use App\Models\CmsFormSubmission;
use App\Models\CmsMedia;
use App\Models\CmsMediaFolder;
use App\Models\Opportunity;
use App\Models\Order;
use App\Models\Page;
use App\Models\Post;
use App\Models\Product;
use App\Models\Project;
use App\Models\Testimonial;
use App\Services\CmsBootstrapService;
use App\Services\CmsMediaUsageService;
use App\Services\ImageUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CmsController extends Controller
{
    public function overview(): Response
    {
        CmsBootstrapService::ensureInitialized();

        $pagesTotal = Page::count();
        $pagesPublished = Page::where('is_published', true)->count();
        $projectsTotal = Project::count();
        $projectsPublished = Project::where('is_published', true)->count();
        $productsTotal = Product::count();
        $productsActive = Product::where('is_active', true)->count();

        $recentSubmissions = CmsFormSubmission::with('form:id,name')
            ->latest()
            ->take(5)
            ->get();

        $recentChanges = collect()
            ->merge(Page::latest('updated_at')->take(4)->get()->map(fn ($p) => [
                'type' => 'Página',
                'title' => $p->title,
                'status' => $p->has_unpublished_changes ? 'Borrador pendiente' : ($p->is_published ? 'Publicada' : 'Borrador'),
                'updated_at' => optional($p->updated_at)->toIso8601String(),
                'href' => "/admin/pages/{$p->id}/edit",
            ]))
            ->merge(Product::latest('updated_at')->take(3)->get()->map(fn ($p) => [
                'type' => 'Producto',
                'title' => $p->name,
                'status' => $p->is_active ? 'Activo' : 'Inactivo',
                'updated_at' => optional($p->updated_at)->toIso8601String(),
                'href' => "/admin/products/{$p->id}/edit",
            ]))
            ->merge(Project::latest('updated_at')->take(3)->get()->map(fn ($p) => [
                'type' => 'Proyecto',
                'title' => $p->title,
                'status' => $p->is_published ? 'Publicado' : 'Borrador',
                'updated_at' => optional($p->updated_at)->toIso8601String(),
                'href' => "/admin/projects/{$p->id}/edit",
            ]))
            ->merge(CmsDivision::latest('updated_at')->take(3)->get()->map(fn ($d) => [
                'type' => 'División',
                'title' => $d->name,
                'status' => $d->is_visible ? 'Visible' : 'Oculta',
                'updated_at' => optional($d->updated_at)->toIso8601String(),
                'href' => '/admin/cms/divisions',
            ]))
            ->sortByDesc('updated_at')
            ->take(8)
            ->values();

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
                'media_total' => CmsMedia::count(),
                'banners_active' => CmsBanner::where('is_active', true)->count(),
                'submissions_new' => CmsFormSubmission::where('status', 'new')->count(),
                'submissions_total' => CmsFormSubmission::count(),
                'posts_total' => Post::count(),
                'posts_published' => Post::where('is_published', true)->count(),
                'orders_total' => Order::count(),
                'testimonials_total' => Testimonial::count(),
            ],
            'recent_pages' => Page::select('id', 'title', 'slug', 'is_published', 'has_unpublished_changes', 'updated_at')
                ->latest('updated_at')
                ->take(6)
                ->get(),
            'recent_submissions' => $recentSubmissions,
            'recent_changes' => $recentChanges,
        ]);
    }

    // ------------------------------------------------------------------
    // 3. IDENTIDAD Y APARIENCIA
    // ------------------------------------------------------------------
    public function appearance(): Response
    {
        CmsBootstrapService::ensureInitialized();
        $config = CmsConfig::where('section', 'appearance')->first();

        return Inertia::render('admin/cms/appearance', [
            'config' => $config,
        ]);
    }

    public function uploadFont(Request $request, ImageUploadService $imageService): JsonResponse
    {
        CmsBootstrapService::ensureMediaFoldersInitialized();

        $request->validate([
            'file' => 'required|file|max:10240',
            'family' => 'required|string|max:120',
            'weight' => 'nullable|string|max:10',
            'style' => 'nullable|in:normal,italic',
        ]);

        $file = $request->file('file');
        $ext = strtolower($file->getClientOriginalExtension() ?: '');
        if (! in_array($ext, ['woff2', 'woff', 'ttf', 'otf'], true)) {
            return response()->json(['message' => 'Formato no válido. Usa WOFF2, WOFF, TTF u OTF.'], 422);
        }

        $diskPath = $imageService->handleUpload($file, 'cms/fonts', true);
        $url = '/storage/'.ltrim($diskPath, '/');
        $folder = CmsMediaFolder::where('slug', 'identidad-de-marca')->first();

        CmsMedia::create([
            'folder_id' => $folder?->id,
            'folder' => $folder?->slug ?? 'identidad-de-marca',
            'name' => trim($request->input('family'))." ({$ext})",
            'original_name' => $file->getClientOriginalName(),
            'filename' => basename($diskPath),
            'disk_path' => $diskPath,
            'url' => $url,
            'mime_type' => $file->getMimeType(),
            'extension' => $ext,
            'file_type' => 'font',
            'size_bytes' => $file->getSize() ?: 0,
            'alt_text' => trim($request->input('family')),
        ]);

        $format = match ($ext) {
            'ttf' => 'truetype',
            'otf' => 'opentype',
            default => $ext,
        };

        return response()->json([
            'family' => trim($request->input('family')),
            'url' => $url,
            'format' => $format,
            'weight' => $request->input('weight') ?: '400',
            'style' => $request->input('style') ?: 'normal',
        ], 201);
    }

    public function saveAppearance(Request $request): RedirectResponse
    {
        CmsBootstrapService::ensureInitialized();

        $validated = $request->validate([
            'data' => 'required|array',
            'publish' => 'boolean',
        ]);

        $config = CmsConfig::firstOrCreate(['section' => 'appearance']);
        $publish = $request->boolean('publish');

        $config->draft_data = $validated['data'];
        if ($publish) {
            $config->published_data = $validated['data'];
            $config->has_unpublished_changes = false;
            $config->published_at = now();
        } else {
            $config->has_unpublished_changes = true;
        }
        $config->save();

        return back()->with('success', $publish ? 'Identidad y apariencia publicadas en el sitio.' : 'Borrador de apariencia guardado.');
    }

    // ------------------------------------------------------------------
    // 4. MENÚS Y NAVEGACIÓN
    // ------------------------------------------------------------------
    public function navigation(): Response
    {
        CmsBootstrapService::ensureInitialized();
        $config = CmsConfig::where('section', 'navigation')->first();
        $pages = Page::select('id', 'title', 'slug', 'is_published')->orderBy('title')->get();

        return Inertia::render('admin/cms/navigation', [
            'config' => $config,
            'available_pages' => $pages,
        ]);
    }

    public function saveNavigation(Request $request): RedirectResponse
    {
        CmsBootstrapService::ensureInitialized();

        $validated = $request->validate([
            'data' => 'required|array',
            'publish' => 'boolean',
        ]);

        $config = CmsConfig::firstOrCreate(['section' => 'navigation']);
        $publish = $request->boolean('publish');

        $config->draft_data = $validated['data'];
        if ($publish) {
            $config->published_data = $validated['data'];
            $config->has_unpublished_changes = false;
            $config->published_at = now();
        } else {
            $config->has_unpublished_changes = true;
        }
        $config->save();

        return back()->with('success', $publish ? 'Menús y navegación publicados en el sitio.' : 'Borrador de navegación guardado.');
    }

    // ------------------------------------------------------------------
    // 5. BIBLIOTECA MULTIMEDIA Y CARPETAS
    // ------------------------------------------------------------------
    public function media(Request $request): Response|JsonResponse
    {
        CmsBootstrapService::ensureInitialized();
        CmsBootstrapService::ensureMediaFoldersInitialized();

        $query = CmsMedia::with('folderRelation:id,name,slug,parent_id')->latest();

        if ($folderId = $request->integer('folder_id')) {
            $query->where('folder_id', $folderId);
        } elseif ($folder = $request->string('folder')->trim()->toString()) {
            if ($folder !== 'all') {
                $query->where('folder', $folder);
            }
        }

        if ($type = $request->string('type')->trim()->toString()) {
            if ($type !== 'all') {
                $query->where('file_type', $type);
            }
        }

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('original_name', 'like', "%{$search}%")
                    ->orWhere('filename', 'like', "%{$search}%")
                    ->orWhere('alt_text', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $items = $query->get()->map(function (CmsMedia $item) {
            $usages = CmsMediaUsageService::getUsageLocations($item);
            $item->setAttribute('usages', $usages);
            $item->setAttribute('usage_count', count($usages));
            $item->setAttribute('folder_name', $item->folderRelation?->name ?? Str::title(str_replace('-', ' ', (string) $item->folder)));

            return $item;
        });

        $folders = CmsMediaFolder::withCount(['mediaItems', 'children'])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        if ($request->boolean('json') || $request->wantsJson()) {
            return response()->json([
                'items' => $items,
                'folders' => $folders,
            ]);
        }

        return Inertia::render('admin/cms/media', [
            'media_items' => $items,
            'folders' => $folders,
        ]);
    }

    public function uploadMedia(Request $request, ImageUploadService $imageService): JsonResponse|RedirectResponse
    {
        CmsBootstrapService::ensureMediaFoldersInitialized();

        $request->validate([
            'files' => 'required|array|min:1',
            'files.*' => 'required|file|max:20480',
            'folder_id' => 'nullable|integer|exists:cms_media_folders,id',
            'folder' => 'nullable|string|max:80',
            'custom_name' => 'nullable|string|max:255',
            'alt_text' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        $targetFolder = null;
        if ($fid = $request->integer('folder_id')) {
            $targetFolder = CmsMediaFolder::find($fid);
        } elseif ($folderInput = $request->string('folder')->trim()->toString()) {
            $slug = Str::slug($folderInput) ?: 'recursos-generales';
            $targetFolder = CmsMediaFolder::firstOrCreate(
                ['slug' => $slug, 'parent_id' => null],
                ['name' => Str::title(str_replace('-', ' ', $slug)), 'sort_order' => 50]
            );
        }

        if (! $targetFolder) {
            $targetFolder = CmsMediaFolder::where('slug', 'recursos-generales')->first()
                ?? CmsMediaFolder::first();
        }

        $folderSlug = $targetFolder?->slug ?? 'general';
        $created = [];
        $files = $request->file('files', []);

        foreach ($files as $idx => $file) {
            $mime = (string) $file->getMimeType();
            $ext = strtolower($file->getClientOriginalExtension() ?: '');
            $fileType = match (true) {
                str_starts_with($mime, 'video/') || in_array($ext, ['mp4', 'webm', 'mov'], true) => 'video',
                $mime === 'application/pdf' || $ext === 'pdf' => 'pdf',
                in_array($ext, ['woff2', 'woff', 'ttf', 'otf'], true) => 'font',
                $ext === 'svg' => 'graphic',
                default => 'image',
            };

            $diskPath = $imageService->handleUpload($file, "cms/{$folderSlug}");
            $meta = $imageService->inspectStoredFile($diskPath);
            $url = '/storage/'.ltrim($diskPath, '/');
            $origFileName = $file->getClientOriginalName();
            $baseTitle = pathinfo($origFileName, PATHINFO_FILENAME) ?: 'archivo';
            $customName = trim((string) $request->input('custom_name', ''));
            $visibleName = $customName !== ''
                ? (count($files) > 1 ? "{$customName} (".($idx + 1).')' : $customName)
                : $baseTitle;

            $created[] = CmsMedia::create([
                'folder_id' => $targetFolder?->id,
                'folder' => $folderSlug,
                'name' => $visibleName,
                'original_name' => $origFileName,
                'filename' => basename($diskPath),
                'disk_path' => $diskPath,
                'url' => $url,
                'mime_type' => $meta['mime_type'] ?? $mime,
                'extension' => $meta['extension'] ?: $ext,
                'file_type' => $fileType,
                'size_bytes' => $meta['size_bytes'] ?: ($file->getSize() ?: 0),
                'width' => $meta['width'],
                'height' => $meta['height'],
                'alt_text' => $request->input('alt_text') ?: $visibleName,
                'description' => $request->input('description'),
            ]);
        }

        if ($request->wantsJson()) {
            return response()->json(['created' => $created], 201);
        }

        return back()->with('success', count($created).' archivo(s) subido(s) correctamente.');
    }

    public function updateMedia(Request $request, CmsMedia $cmsMedia): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'folder_id' => 'nullable|integer|exists:cms_media_folders,id',
            'alt_text' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        $updateData = [
            'name' => trim($validated['name']),
            'alt_text' => $validated['alt_text'] ?? null,
            'description' => $validated['description'] ?? null,
        ];

        if (! empty($validated['folder_id'])) {
            $folder = CmsMediaFolder::find($validated['folder_id']);
            if ($folder) {
                $updateData['folder_id'] = $folder->id;
                $updateData['folder'] = $folder->slug;
            }
        }

        // Conserva url y disk_path intactos para no romper referencias
        $cmsMedia->update($updateData);

        return back()->with('success', 'Metadatos del archivo actualizados.');
    }

    public function replaceMedia(Request $request, CmsMedia $cmsMedia, ImageUploadService $imageService): RedirectResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,webp,gif,svg,ico,pdf,mp4,webm,mov|max:20480',
        ]);

        $file = $request->file('file');
        $folderSlug = $cmsMedia->folder ?: 'general';
        $oldUrl = $cmsMedia->url;
        $newPath = $imageService->handleUpload($file, "cms/{$folderSlug}");
        $meta = $imageService->inspectStoredFile($newPath);
        $newUrl = '/storage/'.ltrim($newPath, '/');

        if (! str_starts_with($cmsMedia->disk_path, '/images/') && Storage::disk('public')->exists($cmsMedia->disk_path)) {
            Storage::disk('public')->delete($cmsMedia->disk_path);
        }

        $cmsMedia->update([
            'original_name' => $file->getClientOriginalName(),
            'filename' => basename($newPath),
            'disk_path' => $newPath,
            'url' => $newUrl,
            'mime_type' => $meta['mime_type'] ?? (string) $file->getMimeType(),
            'extension' => $meta['extension'],
            'size_bytes' => $meta['size_bytes'] ?: ($file->getSize() ?: 0),
            'width' => $meta['width'],
            'height' => $meta['height'],
        ]);

        CmsMediaUsageService::replaceUrlReferences($oldUrl, $newUrl);

        return back()->with('success', 'Archivo reemplazado conservando sus referencias.');
    }

    public function destroyMedia(CmsMedia $cmsMedia): RedirectResponse|JsonResponse
    {
        $usages = CmsMediaUsageService::getUsageLocations($cmsMedia);
        if (count($usages) > 0) {
            $msg = 'No se puede eliminar porque está en uso en: '.implode(', ', $usages).'.';
            if (request()->wantsJson()) {
                return response()->json(['message' => $msg, 'usages' => $usages], 422);
            }

            return back()->with('error', $msg);
        }

        if (! str_starts_with($cmsMedia->disk_path, '/images/') && Storage::disk('public')->exists($cmsMedia->disk_path)) {
            Storage::disk('public')->delete($cmsMedia->disk_path);
        }

        $cmsMedia->delete();

        return back()->with('success', 'Archivo eliminado de la biblioteca.');
    }

    public function downloadMedia(CmsMedia $cmsMedia)
    {
        $absPath = str_starts_with((string) $cmsMedia->disk_path, '/images/')
            ? public_path(ltrim((string) $cmsMedia->disk_path, '/'))
            : storage_path('app/public/'.ltrim((string) $cmsMedia->disk_path, '/'));

        if (! is_file($absPath)) {
            abort(404, 'Archivo no encontrado.');
        }

        $ext = $cmsMedia->extension ?: pathinfo($absPath, PATHINFO_EXTENSION);
        $downloadName = Str::slug($cmsMedia->name ?: 'archivo').($ext ? ".{$ext}" : '');

        return response()->download($absPath, $downloadName);
    }

    public function bulkMoveMedia(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'media_ids' => 'required|array|min:1',
            'media_ids.*' => 'integer|exists:cms_media,id',
            'folder_id' => 'required|integer|exists:cms_media_folders,id',
        ]);

        $folder = CmsMediaFolder::findOrFail($validated['folder_id']);
        CmsMedia::whereIn('id', $validated['media_ids'])->update([
            'folder_id' => $folder->id,
            'folder' => $folder->slug,
        ]);

        return back()->with('success', count($validated['media_ids'])." archivo(s) movido(s) a '{$folder->name}'.");
    }

    public function bulkDestroyMedia(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'media_ids' => 'required|array|min:1',
            'media_ids.*' => 'integer|exists:cms_media,id',
        ]);

        $deleted = 0;
        $protected = [];

        foreach (CmsMedia::whereIn('id', $validated['media_ids'])->get() as $item) {
            $usages = CmsMediaUsageService::getUsageLocations($item);
            if (count($usages) > 0) {
                $protected[] = $item->name;
                continue;
            }
            if (! str_starts_with($item->disk_path, '/images/') && Storage::disk('public')->exists($item->disk_path)) {
                Storage::disk('public')->delete($item->disk_path);
            }
            $item->delete();
            $deleted++;
        }

        if (count($protected) > 0) {
            return back()->with('info', "Eliminados: {$deleted}. Protegidos por estar en uso: ".implode(', ', $protected).'.');
        }

        return back()->with('success', "{$deleted} archivo(s) eliminado(s) correctamente.");
    }

    public function storeMediaFolder(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:120',
            'parent_id' => 'nullable|integer|exists:cms_media_folders,id',
        ]);

        $slug = Str::slug($validated['name']) ?: 'carpeta';
        CmsMediaFolder::create([
            'parent_id' => $validated['parent_id'] ?? null,
            'name' => trim($validated['name']),
            'slug' => $slug,
            'sort_order' => (CmsMediaFolder::max('sort_order') ?? 0) + 1,
            'is_system' => false,
        ]);

        return back()->with('success', "Carpeta '{$validated['name']}' creada.");
    }

    public function updateMediaFolder(Request $request, CmsMediaFolder $folder): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:120',
            'parent_id' => 'nullable|integer|exists:cms_media_folders,id',
        ]);

        $newParentId = $validated['parent_id'] ?? null;
        if ($newParentId === $folder->id) {
            return back()->with('error', 'Una carpeta no puede moverse dentro de sí misma.');
        }

        $folder->update([
            'name' => trim($validated['name']),
            'slug' => Str::slug($validated['name']) ?: $folder->slug,
            'parent_id' => $newParentId,
        ]);

        return back()->with('success', 'Carpeta actualizada.');
    }

    public function destroyMediaFolder(CmsMediaFolder $folder): RedirectResponse
    {
        if ($folder->mediaItems()->exists() || $folder->children()->exists()) {
            return back()->with('error', 'Solo se pueden eliminar carpetas vacías (sin archivos ni subcarpetas).');
        }

        $folder->delete();

        return back()->with('success', 'Carpeta eliminada.');
    }

    // ------------------------------------------------------------------
    // 6. SERVICIOS Y DIVISIONES
    // ------------------------------------------------------------------
    public function divisions(): Response
    {
        CmsBootstrapService::ensureInitialized();

        return Inertia::render('admin/cms/divisions', [
            'divisions' => CmsDivision::orderBy('sort_order')->get(),
        ]);
    }

    public function storeDivision(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:255',
            'intro_text' => 'nullable|string|max:1000',
            'description' => 'nullable|string',
            'icon_name' => 'nullable|string|max:80',
            'logo_url' => 'nullable|string|max:500',
            'cover_image_url' => 'nullable|string|max:500',
            'gallery' => 'nullable|array',
            'services_list' => 'nullable|array',
            'cta_label' => 'nullable|string|max:80',
            'cta_url' => 'nullable|string|max:500',
            'is_visible' => 'boolean',
        ]);

        $slug = Str::slug($validated['name']);
        $base = $slug;
        $i = 1;
        while (CmsDivision::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        $validated['slug'] = $slug;
        $validated['sort_order'] = (CmsDivision::max('sort_order') ?? 0) + 1;
        CmsDivision::create($validated);

        return back()->with('success', 'División creada correctamente.');
    }

    public function updateDivision(Request $request, CmsDivision $cmsDivision): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:255',
            'intro_text' => 'nullable|string|max:1000',
            'description' => 'nullable|string',
            'icon_name' => 'nullable|string|max:80',
            'logo_url' => 'nullable|string|max:500',
            'cover_image_url' => 'nullable|string|max:500',
            'gallery' => 'nullable|array',
            'services_list' => 'nullable|array',
            'cta_label' => 'nullable|string|max:80',
            'cta_url' => 'nullable|string|max:500',
            'is_visible' => 'boolean',
            'publish' => 'boolean',
        ]);

        $publish = $request->boolean('publish', true);
        unset($validated['publish']);

        if ($publish) {
            $validated['has_unpublished_changes'] = false;
            $validated['draft_data'] = null;
            $cmsDivision->update($validated);
        } else {
            $cmsDivision->update([
                'draft_data' => $validated,
                'has_unpublished_changes' => true,
            ]);
        }

        return back()->with('success', $publish ? 'División actualizada y publicada.' : 'Borrador de división guardado.');
    }

    public function reorderDivisions(Request $request): RedirectResponse
    {
        $request->validate([
            'ordered_ids' => 'required|array',
            'ordered_ids.*' => 'integer|exists:cms_divisions,id',
        ]);

        foreach ($request->input('ordered_ids') as $idx => $id) {
            CmsDivision::where('id', $id)->update(['sort_order' => $idx + 1]);
        }

        return back()->with('success', 'Orden de divisiones actualizado.');
    }

    // ------------------------------------------------------------------
    // 10. BANNERS Y PROMOCIONES
    // ------------------------------------------------------------------
    public function banners(): Response
    {
        return Inertia::render('admin/cms/banners', [
            'banners' => CmsBanner::orderBy('sort_order')->latest()->get(),
        ]);
    }

    public function storeBanner(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'banner_type' => 'required|in:top_bar,inline_banner,popup',
            'image_url' => 'nullable|string|max:500',
            'cta_label' => 'nullable|string|max:80',
            'cta_url' => 'nullable|string|max:500',
            'bg_color' => 'nullable|string|max:30',
            'text_color' => 'nullable|string|max:30',
            'button_color' => 'nullable|string|max:30',
            'placement' => 'required|in:all,home,shop,portfolio',
            'show_desktop' => 'boolean',
            'show_tablet' => 'boolean',
            'show_mobile' => 'boolean',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date',
            'is_active' => 'boolean',
        ]);

        $validated['sort_order'] = (CmsBanner::max('sort_order') ?? 0) + 1;
        CmsBanner::create($validated);

        return back()->with('success', 'Banner creado correctamente.');
    }

    public function updateBanner(Request $request, CmsBanner $cmsBanner): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'banner_type' => 'required|in:top_bar,inline_banner,popup',
            'image_url' => 'nullable|string|max:500',
            'cta_label' => 'nullable|string|max:80',
            'cta_url' => 'nullable|string|max:500',
            'bg_color' => 'nullable|string|max:30',
            'text_color' => 'nullable|string|max:30',
            'button_color' => 'nullable|string|max:30',
            'placement' => 'required|in:all,home,shop,portfolio',
            'show_desktop' => 'boolean',
            'show_tablet' => 'boolean',
            'show_mobile' => 'boolean',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date',
            'is_active' => 'boolean',
        ]);

        $cmsBanner->update($validated);

        return back()->with('success', 'Banner actualizado.');
    }

    public function destroyBanner(CmsBanner $cmsBanner): RedirectResponse
    {
        $cmsBanner->delete();

        return back()->with('success', 'Banner eliminado.');
    }

    // ------------------------------------------------------------------
    // 11. FORMULARIOS Y SOLICITUDES
    // ------------------------------------------------------------------
    public function forms(): Response
    {
        CmsBootstrapService::ensureInitialized();

        return Inertia::render('admin/cms/forms', [
            'forms' => CmsForm::withCount('submissions')->latest()->get(),
            'submissions' => CmsFormSubmission::with(['form:id,name', 'client:id,name', 'opportunity:id,folio,title'])
                ->latest()
                ->take(100)
                ->get(),
        ]);
    }

    public function storeForm(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'fields' => 'required|array|min:1',
            'submit_label' => 'required|string|max:80',
            'confirmation_message' => 'nullable|string|max:500',
            'is_active' => 'boolean',
        ]);

        $slug = Str::slug($validated['name']);
        $base = $slug;
        $i = 1;
        while (CmsForm::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }
        $validated['slug'] = $slug;

        CmsForm::create($validated);

        return back()->with('success', 'Formulario creado correctamente.');
    }

    public function updateForm(Request $request, CmsForm $cmsForm): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'fields' => 'required|array|min:1',
            'submit_label' => 'required|string|max:80',
            'confirmation_message' => 'nullable|string|max:500',
            'is_active' => 'boolean',
        ]);

        $cmsForm->update($validated);

        return back()->with('success', 'Formulario actualizado.');
    }

    public function destroyForm(CmsForm $cmsForm): RedirectResponse
    {
        $cmsForm->delete();

        return back()->with('success', 'Formulario eliminado.');
    }

    public function updateSubmission(Request $request, CmsFormSubmission $submission): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:new,in_review,converted,archived',
            'notes' => 'nullable|string|max:2000',
        ]);

        $submission->update($validated);

        return back()->with('success', 'Solicitud actualizada.');
    }

    public function convertSubmissionToCrm(CmsFormSubmission $submission): RedirectResponse
    {
        if ($submission->opportunity_id) {
            return back()->with('info', 'Esta solicitud ya fue vinculada al CRM.');
        }

        $client = null;
        if ($submission->contact_email) {
            $client = Client::where('email', $submission->contact_email)->first();
        }
        if (! $client && $submission->contact_phone) {
            $client = Client::where('phone', $submission->contact_phone)->orWhere('whatsapp', $submission->contact_phone)->first();
        }

        if (! $client) {
            $client = Client::create([
                'name' => $submission->contact_name ?: 'Prospecto Web',
                'email' => $submission->contact_email,
                'phone' => $submission->contact_phone,
                'whatsapp' => $submission->contact_phone,
                'channel' => 'website',
                'first_contact_at' => now()->toDateString(),
                'status' => 'active',
            ]);
        }

        $nextId = (Opportunity::withTrashed()->max('id') ?? 0) + 1;
        $folio = sprintf('OPP-WEB-%04d', $nextId);

        $opportunity = Opportunity::create([
            'folio' => $folio,
            'client_id' => $client->id,
            'universe' => in_array($submission->universe, ['print', 'studio', 'moments'], true) ? $submission->universe : 'print',
            'title' => 'Solicitud Web: '.($submission->contact_name ?: $submission->form?->name ?: 'Contacto'),
            'description' => collect($submission->payload)->map(fn ($v, $k) => "{$k}: ".(is_array($v) ? implode(', ', $v) : $v))->implode("\n"),
            'contact_channel' => 'website',
            'entry_date' => now()->toDateString(),
            'priority' => 'medium',
            'stage' => 'nuevo_contacto',
        ]);

        $submission->update([
            'client_id' => $client->id,
            'opportunity_id' => $opportunity->id,
            'status' => 'converted',
        ]);

        return back()->with('success', "Solicitud vinculada al CRM como oportunidad {$folio}.");
    }

    // ------------------------------------------------------------------
    // 12. SEO Y ANALÍTICA
    // ------------------------------------------------------------------
    public function seo(): Response
    {
        CmsBootstrapService::ensureInitialized();
        $config = CmsConfig::where('section', 'seo')->first();

        $pages = Page::select('id', 'title', 'slug', 'seo_title', 'seo_description', 'og_image_url', 'noindex', 'is_published')
            ->latest('updated_at')
            ->get();

        $withSeo = $pages->filter(fn (Page $p) => filled($p->seo_description))->count();

        return Inertia::render('admin/cms/seo', [
            'config' => $config,
            'pages' => $pages,
            'seo_stats' => [
                'total_pages' => $pages->count(),
                'with_description' => $withSeo,
                'without_description' => max(0, $pages->count() - $withSeo),
                'published_projects' => Project::where('is_published', true)->count(),
                'active_products' => Product::where('is_active', true)->count(),
            ],
        ]);
    }

    public function saveSeo(Request $request): RedirectResponse
    {
        CmsBootstrapService::ensureInitialized();

        $validated = $request->validate([
            'data' => 'required|array',
            'publish' => 'boolean',
        ]);

        $config = CmsConfig::firstOrCreate(['section' => 'seo']);
        $publish = $request->boolean('publish');

        $config->draft_data = $validated['data'];
        if ($publish) {
            $config->published_data = $validated['data'];
            $config->has_unpublished_changes = false;
            $config->published_at = now();
        } else {
            $config->has_unpublished_changes = true;
        }
        $config->save();

        return back()->with('success', $publish ? 'Configuración SEO publicada.' : 'Borrador SEO guardado.');
    }

    public function updatePageSeo(Request $request, Page $page): RedirectResponse
    {
        $validated = $request->validate([
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'og_image_url' => 'nullable|string|max:500',
            'noindex' => 'boolean',
        ]);

        $page->update($validated);

        return back()->with('success', "SEO de '{$page->title}' actualizado.");
    }

    // ------------------------------------------------------------------
    // 13. CONFIGURACIÓN WEB
    // ------------------------------------------------------------------
    public function settings(): Response
    {
        CmsBootstrapService::ensureInitialized();
        $config = CmsConfig::where('section', 'web_settings')->first();

        return Inertia::render('admin/cms/settings', [
            'config' => $config,
        ]);
    }

    public function saveSettings(Request $request): RedirectResponse
    {
        CmsBootstrapService::ensureInitialized();

        $validated = $request->validate([
            'data' => 'required|array',
            'publish' => 'boolean',
        ]);

        $config = CmsConfig::firstOrCreate(['section' => 'web_settings']);
        $publish = $request->boolean('publish');

        $config->draft_data = $validated['data'];
        if ($publish) {
            $config->published_data = $validated['data'];
            $config->has_unpublished_changes = false;
            $config->published_at = now();
            CmsBootstrapService::syncBusinessSettingsFromWebSettings($validated['data']);
        } else {
            $config->has_unpublished_changes = true;
        }
        $config->save();

        return back()->with('success', $publish ? 'Configuración web publicada.' : 'Borrador de configuración guardado.');
    }
}
