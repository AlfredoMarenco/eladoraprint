<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Services\ImageUploadService;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(): Response
    {
        $projects = Project::with('category')->orderByDesc('is_featured')->latest()->paginate(15);

        return Inertia::render('admin/projects/index', [
            'projects' => $projects,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/projects/create', [
            'categories' => Category::orderBy('sort_order')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request, ImageUploadService $imageService): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:projects,slug',
            'category_id' => 'required|exists:categories,id',
            'division' => 'nullable|string|max:80',
            'description' => 'nullable|string',
            'client' => 'nullable|string|max:255',
            'role' => 'nullable|string|max:255',
            'project_url' => 'nullable|url',
            'video_url' => 'nullable|url',
            'completion_date' => 'nullable|date',
            'is_published' => 'boolean',
            'is_featured' => 'boolean',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'cover_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'cover_image_url' => 'nullable|string|max:500',
            'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'gallery_urls' => 'nullable|array',
            'gallery_urls.*' => 'string|max:500',
        ]);

        $slug = Str::slug($validated['slug'] ?: $validated['title']);
        $base = $slug;
        $i = 1;
        while (Project::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }
        $validated['slug'] = $slug;

        if ($request->hasFile('cover_image')) {
            $validated['cover_image'] = $imageService->handleUpload($request->file('cover_image'), 'projects');
        } elseif (! empty($validated['cover_image_url'])) {
            $validated['cover_image'] = ltrim(str_replace('/storage/', '', $validated['cover_image_url']), '/');
        } else {
            unset($validated['cover_image']);
        }

        unset($validated['images'], $validated['cover_image_url'], $validated['gallery_urls']);

        $project = Project::create($validated);

        $order = 0;
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $path = $imageService->handleUpload($image, 'projects/gallery');
                $project->images()->create(['image_path' => $path, 'order' => $order++]);
            }
        }
        foreach ($request->input('gallery_urls', []) as $url) {
            $clean = str_starts_with($url, '/storage/') ? substr($url, 9) : $url;
            $project->images()->create(['image_path' => $clean, 'order' => $order++]);
        }

        return redirect()->route('admin.projects.index')->with('success', 'Proyecto creado exitosamente.');
    }

    public function edit(Project $project): Response
    {
        $project->load('images');

        return Inertia::render('admin/projects/edit', [
            'project' => $project,
            'categories' => Category::orderBy('sort_order')->orderBy('name')->get(),
        ]);
    }

    public function update(Request $request, Project $project, ImageUploadService $imageService): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:projects,slug,'.$project->id,
            'category_id' => 'required|exists:categories,id',
            'division' => 'nullable|string|max:80',
            'description' => 'nullable|string',
            'client' => 'nullable|string|max:255',
            'role' => 'nullable|string|max:255',
            'project_url' => 'nullable|url',
            'video_url' => 'nullable|url',
            'completion_date' => 'nullable|date',
            'is_published' => 'boolean',
            'is_featured' => 'boolean',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'cover_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'cover_image_url' => 'nullable|string|max:500',
            'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'gallery_urls' => 'nullable|array',
            'gallery_urls.*' => 'string|max:500',
        ]);

        $validated['slug'] = Str::slug($validated['slug'] ?: $validated['title']) ?: $project->slug;

        if ($request->hasFile('cover_image')) {
            $validated['cover_image'] = $imageService->handleUpload($request->file('cover_image'), 'projects');
        } elseif (! empty($validated['cover_image_url'])) {
            $validated['cover_image'] = str_starts_with($validated['cover_image_url'], '/storage/')
                ? substr($validated['cover_image_url'], 9)
                : $validated['cover_image_url'];
        } else {
            unset($validated['cover_image']);
        }

        unset($validated['images'], $validated['cover_image_url'], $validated['gallery_urls']);

        $project->update($validated);

        $lastOrder = ($project->images()->max('order') ?? -1) + 1;
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $path = $imageService->handleUpload($image, 'projects/gallery');
                $project->images()->create(['image_path' => $path, 'order' => $lastOrder++]);
            }
        }
        foreach ($request->input('gallery_urls', []) as $url) {
            $clean = str_starts_with($url, '/storage/') ? substr($url, 9) : $url;
            $project->images()->create(['image_path' => $clean, 'order' => $lastOrder++]);
        }

        return redirect()->route('admin.projects.index')->with('success', 'Proyecto actualizado exitosamente.');
    }

    public function duplicate(Project $project): RedirectResponse
    {
        $baseSlug = Str::slug($project->slug.'-copia');
        $slug = $baseSlug;
        $i = 1;
        while (Project::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        $copy = $project->replicate(['slug', 'is_published', 'is_featured']);
        $copy->title = $project->title.' (Copia)';
        $copy->slug = $slug;
        $copy->is_published = false;
        $copy->is_featured = false;
        $copy->save();

        foreach ($project->images as $img) {
            $copy->images()->create([
                'image_path' => $img->image_path,
                'order' => $img->order,
            ]);
        }

        return redirect()->route('admin.projects.edit', $copy)->with('success', 'Proyecto duplicado.');
    }

    public function destroyImage(Project $project, ProjectImage $image): RedirectResponse
    {
        if ($image->project_id === $project->id) {
            $image->delete();
        }

        return back()->with('success', 'Imagen eliminada de la galería.');
    }

    public function destroy(Project $project): RedirectResponse
    {
        try {
            $project->delete();

            return redirect()->route('admin.projects.index')->with('success', 'Proyecto eliminado.');
        } catch (QueryException $e) {
            if ($e->getCode() === '23000') {
                return redirect()->route('admin.projects.index')->with('error', 'El proyecto no se puede eliminar porque tiene elementos asociados.');
            }
            throw $e;
        }
    }
}
