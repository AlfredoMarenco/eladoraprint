<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        $categories = Category::withCount(['projects', 'products'])
            ->orderBy('sort_order')
            ->latest('id')
            ->paginate(25);

        return Inertia::render('admin/categories/index', [
            'categories' => $categories,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/categories/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:categories,slug',
            'description' => 'nullable|string|max:1000',
            'image_url' => 'nullable|string|max:500',
            'type' => 'nullable|in:category,collection',
            'scope' => 'nullable|in:all,projects,products,services',
            'is_active' => 'boolean',
        ]);

        $slug = Str::slug($validated['slug'] ?: $validated['name']);
        $base = $slug;
        $i = 1;
        while (Category::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        $validated['slug'] = $slug;
        $validated['type'] = $validated['type'] ?? 'category';
        $validated['scope'] = $validated['scope'] ?? 'all';
        $validated['sort_order'] = (Category::max('sort_order') ?? 0) + 1;
        $validated['is_active'] = $request->boolean('is_active', true);

        Category::create($validated);

        return redirect()->route('admin.categories.index')->with('success', 'Categoría creada.');
    }

    public function edit(Category $category): Response
    {
        $category->loadCount(['projects', 'products']);

        return Inertia::render('admin/categories/edit', [
            'category' => $category,
        ]);
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:categories,slug,'.$category->id,
            'description' => 'nullable|string|max:1000',
            'image_url' => 'nullable|string|max:500',
            'type' => 'nullable|in:category,collection',
            'scope' => 'nullable|in:all,projects,products,services',
            'is_active' => 'boolean',
        ]);

        $validated['slug'] = Str::slug($validated['slug'] ?: $validated['name']) ?: $category->slug;
        $category->update($validated);

        return redirect()->route('admin.categories.index')->with('success', 'Categoría actualizada.');
    }

    public function reorder(Request $request): RedirectResponse
    {
        $request->validate([
            'ordered_ids' => 'required|array',
            'ordered_ids.*' => 'integer|exists:categories,id',
        ]);

        foreach ($request->input('ordered_ids') as $idx => $id) {
            Category::where('id', $id)->update(['sort_order' => $idx + 1]);
        }

        return back()->with('success', 'Orden actualizado.');
    }

    public function destroy(Category $category): RedirectResponse
    {
        try {
            if ($category->projects()->exists() || $category->products()->exists()) {
                return redirect()->route('admin.categories.index')->with('error', 'La categoría no se puede eliminar porque tiene proyectos o productos asociados.');
            }

            $category->delete();

            return redirect()->route('admin.categories.index')->with('success', 'Categoría eliminada.');
        } catch (QueryException $e) {
            if ($e->getCode() === '23000') {
                return redirect()->route('admin.categories.index')->with('error', 'La categoría no se puede eliminar porque tiene proyectos o elementos asociados.');
            }
            throw $e;
        }
    }
}
