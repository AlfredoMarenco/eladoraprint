<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Services\ImageUploadService;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        $products = Product::with(['images', 'category'])
            ->orderByDesc('is_featured')
            ->latest('id')
            ->paginate(15);

        return Inertia::render('admin/products/index', [
            'products' => $products,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/products/create', [
            'categories' => Category::orderBy('sort_order')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request, ImageUploadService $imageService): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:products,slug',
            'sku' => 'nullable|string|max:100',
            'category_id' => 'nullable|exists:categories,id',
            'description' => 'nullable|string',
            'base_price' => 'required|numeric|min:0',
            'promo_price' => 'nullable|numeric|min:0',
            'type' => 'required|in:physical,digital,service',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'stock' => 'nullable|integer|min:0',
            'customization_options' => 'nullable|array',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'variations' => 'nullable|array',
            'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'gallery_urls' => 'nullable|array',
            'gallery_urls.*' => 'string|max:500',
        ]);

        $slug = Str::slug($validated['slug'] ?: $validated['name']);
        $base = $slug;
        $i = 1;
        while (Product::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }
        $validated['slug'] = $slug;

        $variations = $validated['variations'] ?? [];
        $galleryUrls = $validated['gallery_urls'] ?? [];
        unset($validated['images'], $validated['variations'], $validated['gallery_urls']);

        $product = Product::create($validated);

        foreach ($variations as $v) {
            if (! empty($v['name']) && ! empty($v['value'])) {
                $product->variations()->create([
                    'name' => $v['name'],
                    'value' => $v['value'],
                    'price_adjustment' => (float) ($v['price_adjustment'] ?? 0),
                    'stock' => isset($v['stock']) && $v['stock'] !== '' ? (int) $v['stock'] : null,
                ]);
            }
        }

        $order = 0;
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $path = $imageService->handleUpload($image, 'products');
                $product->images()->create([
                    'image_path' => $path,
                    'is_primary' => $order === 0,
                    'order' => $order++,
                ]);
            }
        }
        foreach ($galleryUrls as $url) {
            $clean = str_starts_with($url, '/storage/') ? substr($url, 9) : $url;
            $product->images()->create([
                'image_path' => $clean,
                'is_primary' => $order === 0,
                'order' => $order++,
            ]);
        }

        return redirect()->route('admin.products.index')->with('success', 'Producto creado exitosamente.');
    }

    public function edit(Product $product): Response
    {
        $product->load(['images', 'variations', 'category']);

        return Inertia::render('admin/products/edit', [
            'product' => $product,
            'categories' => Category::orderBy('sort_order')->orderBy('name')->get(),
        ]);
    }

    public function update(Request $request, Product $product, ImageUploadService $imageService): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:products,slug,'.$product->id,
            'sku' => 'nullable|string|max:100',
            'category_id' => 'nullable|exists:categories,id',
            'description' => 'nullable|string',
            'base_price' => 'required|numeric|min:0',
            'promo_price' => 'nullable|numeric|min:0',
            'type' => 'required|in:physical,digital,service',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'stock' => 'nullable|integer|min:0',
            'customization_options' => 'nullable|array',
            'seo_title' => 'nullable|string|max:255',
            'seo_description' => 'nullable|string|max:500',
            'variations' => 'nullable|array',
            'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'gallery_urls' => 'nullable|array',
            'gallery_urls.*' => 'string|max:500',
        ]);

        $validated['slug'] = Str::slug($validated['slug'] ?: $validated['name']) ?: $product->slug;

        $variations = $request->has('variations') ? ($validated['variations'] ?? []) : null;
        $galleryUrls = $validated['gallery_urls'] ?? [];
        unset($validated['images'], $validated['variations'], $validated['gallery_urls']);

        $product->update($validated);

        if ($variations !== null) {
            $product->variations()->delete();
            foreach ($variations as $v) {
                if (! empty($v['name']) && ! empty($v['value'])) {
                    $product->variations()->create([
                        'name' => $v['name'],
                        'value' => $v['value'],
                        'price_adjustment' => (float) ($v['price_adjustment'] ?? 0),
                        'stock' => isset($v['stock']) && $v['stock'] !== '' ? (int) $v['stock'] : null,
                    ]);
                }
            }
        }

        $lastOrder = ($product->images()->max('order') ?? -1) + 1;
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $path = $imageService->handleUpload($image, 'products');
                $product->images()->create([
                    'image_path' => $path,
                    'is_primary' => $lastOrder === 0,
                    'order' => $lastOrder++,
                ]);
            }
        }
        foreach ($galleryUrls as $url) {
            $clean = str_starts_with($url, '/storage/') ? substr($url, 9) : $url;
            $product->images()->create([
                'image_path' => $clean,
                'is_primary' => $lastOrder === 0,
                'order' => $lastOrder++,
            ]);
        }

        return redirect()->route('admin.products.index')->with('success', 'Producto actualizado exitosamente.');
    }

    public function duplicate(Product $product): RedirectResponse
    {
        $baseSlug = Str::slug($product->slug.'-copia');
        $slug = $baseSlug;
        $i = 1;
        while (Product::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        $copy = $product->replicate(['slug', 'is_active', 'is_featured']);
        $copy->name = $product->name.' (Copia)';
        $copy->slug = $slug;
        $copy->is_active = false;
        $copy->is_featured = false;
        $copy->save();

        foreach ($product->images as $img) {
            $copy->images()->create([
                'image_path' => $img->image_path,
                'is_primary' => $img->is_primary,
                'order' => $img->order,
            ]);
        }

        foreach ($product->variations as $v) {
            $copy->variations()->create([
                'name' => $v->name,
                'value' => $v->value,
                'price_adjustment' => $v->price_adjustment,
                'stock' => $v->stock,
            ]);
        }

        return redirect()->route('admin.products.edit', $copy)->with('success', 'Producto duplicado.');
    }

    public function destroyImage(Product $product, ProductImage $image): RedirectResponse
    {
        if ($image->product_id === $product->id) {
            $image->delete();
        }

        return back()->with('success', 'Imagen eliminada del producto.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        try {
            if (\App\Models\OrderItem::where('product_id', $product->id)->exists()) {
                return redirect()->route('admin.products.index')->with('error', 'El producto no se puede eliminar porque tiene órdenes o compras asociadas.');
            }

            $product->delete();

            return redirect()->route('admin.products.index')->with('success', 'Producto eliminado.');
        } catch (QueryException $e) {
            if ($e->getCode() === '23000') {
                return redirect()->route('admin.products.index')->with('error', 'El producto no se puede eliminar porque tiene otros elementos asociados (como órdenes).');
            }
            throw $e;
        }
    }
}
