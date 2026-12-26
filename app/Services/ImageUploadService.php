<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class ImageUploadService
{
    /**
     * Sube, redimensiona y convierte una imagen a WebP.
     */
    public function uploadAndOptimize(UploadedFile $file, string $path, int $maxWidth = 1920, int $quality = 80): string
    {
        $filename = uniqid().'_'.time().'.webp';
        $fullPath = trim($path, '/').'/'.$filename;

        $manager = new ImageManager(new Driver);
        $image = $manager->read($file->getRealPath());
        $image->scaleDown(width: $maxWidth);
        $encoded = $image->toWebp(quality: $quality);

        Storage::disk('public')->put($fullPath, (string) $encoded);

        return $fullPath;
    }

    /**
     * Maneja la carga de cualquier archivo multimedia preservando PNG, SVG, ICO, PDF y videos,
     * u optimizando fotografías JPG/WEBP con fallback seguro.
     */
    public function handleUpload(UploadedFile $file, string $folder = 'cms', bool $preserveOriginalFormat = false): string
    {
        $folder = trim($folder, '/');
        $ext = strtolower($file->getClientOriginalExtension() ?: $file->extension() ?: '');
        $preserveExts = ['png', 'svg', 'ico', 'pdf', 'mp4', 'webm', 'mov', 'gif'];

        if ($preserveOriginalFormat || in_array($ext, $preserveExts, true)) {
            return (string) Storage::disk('public')->putFile($folder, $file);
        }

        try {
            return $this->uploadAndOptimize($file, $folder);
        } catch (\Throwable) {
            return (string) Storage::disk('public')->putFile($folder, $file);
        }
    }
}
