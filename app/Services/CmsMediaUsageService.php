<?php

namespace App\Services;

use App\Models\Category;
use App\Models\CmsBanner;
use App\Models\CmsConfig;
use App\Models\CmsDivision;
use App\Models\CmsMedia;
use App\Models\Page;
use App\Models\ProductImage;
use App\Models\Project;
use App\Models\ProjectImage;

class CmsMediaUsageService
{
    /**
     * Devuelve un arreglo legible con los módulos exactos donde se utiliza el archivo.
     *
     * @return array<int, string>
     */
    public static function getUsageLocations(CmsMedia $media): array
    {
        $url = (string) ($media->url ?? '');
        $diskPath = (string) ($media->disk_path ?? '');
        if ($url === '' && $diskPath === '') {
            return [];
        }

        $locations = [];

        // 1. Páginas (bloques borrador/publicado y OG image)
        foreach (Page::all(['id', 'title', 'og_image_url', 'draft_blocks', 'published_blocks']) as $page) {
            $encoded = json_encode([$page->og_image_url, $page->draft_blocks, $page->published_blocks], JSON_UNESCAPED_SLASHES) ?: '';
            if (self::containsRef($encoded, $url, $diskPath)) {
                $locations[] = "Página: {$page->title}";
            }
        }

        // 2. Configuraciones globales (Apariencia, SEO, etc.)
        foreach (CmsConfig::all(['id', 'section', 'draft_data', 'published_data']) as $cfg) {
            $encoded = json_encode([$cfg->draft_data, $cfg->published_data], JSON_UNESCAPED_SLASHES) ?: '';
            if (self::containsRef($encoded, $url, $diskPath)) {
                $locations[] = "Configuración CMS: {$cfg->section}";
            }
        }

        // 3. Divisiones
        foreach (CmsDivision::all(['id', 'name', 'cover_image_url', 'logo_url', 'gallery', 'draft_data']) as $div) {
            $encoded = json_encode([$div->cover_image_url, $div->logo_url, $div->gallery, $div->draft_data], JSON_UNESCAPED_SLASHES) ?: '';
            if (self::containsRef($encoded, $url, $diskPath)) {
                $locations[] = "División: {$div->name}";
            }
        }

        // 4. Banners y promociones
        foreach (CmsBanner::where('image_url', $url)->get(['id', 'title']) as $banner) {
            $locations[] = "Banner: {$banner->title}";
        }

        // 5. Categorías y colecciones
        foreach (Category::where('image_url', $url)->get(['id', 'name']) as $cat) {
            $locations[] = "Categoría: {$cat->name}";
        }

        // 6. Proyectos y galería de portafolio
        foreach (Project::where('cover_image', $diskPath)->orWhere('cover_image', $url)->get(['id', 'title']) as $proj) {
            $locations[] = "Proyecto (Portada): {$proj->title}";
        }
        foreach (ProjectImage::with('project:id,title')->where('image_path', $diskPath)->orWhere('image_path', $url)->get() as $pi) {
            $locations[] = 'Proyecto (Galería): '.($pi->project?->title ?? "#{$pi->project_id}");
        }

        // 7. Productos
        foreach (ProductImage::with('product:id,name')->where('image_path', $diskPath)->orWhere('image_path', $url)->get() as $pri) {
            $locations[] = 'Producto: '.($pri->product?->name ?? "#{$pri->product_id}");
        }

        return array_values(array_unique($locations));
    }

    /**
     * Reemplaza referencias de URL cuando un archivo es reemplazado por otro con distinta ruta/extensión.
     */
    public static function replaceUrlReferences(string $oldUrl, string $newUrl): void
    {
        if ($oldUrl === '' || $newUrl === '' || $oldUrl === $newUrl) {
            return;
        }

        CmsBanner::where('image_url', $oldUrl)->update(['image_url' => $newUrl]);
        Category::where('image_url', $oldUrl)->update(['image_url' => $newUrl]);
        CmsDivision::where('cover_image_url', $oldUrl)->update(['cover_image_url' => $newUrl]);
        CmsDivision::where('logo_url', $oldUrl)->update(['logo_url' => $newUrl]);
        Page::where('og_image_url', $oldUrl)->update(['og_image_url' => $newUrl]);
    }

    private static function containsRef(string $haystack, string $url, string $diskPath): bool
    {
        if ($url !== '' && str_contains($haystack, $url)) {
            return true;
        }
        if ($diskPath !== '' && str_contains($haystack, $diskPath)) {
            return true;
        }

        return false;
    }
}
