<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ImageUploadService
{
    /**
     * Optimiza fotografías JPG/JPEG/WEBP usando GD + EXIF nativos de PHP 8.3,
     * corrigiendo rotación de iPhone/Safari y escalando hasta maxWidth.
     */
    public function uploadAndOptimize(UploadedFile $file, string $path, int $maxWidth = 1920, int $quality = 82): string
    {
        $path = trim($path, '/');
        $realPath = $file->getRealPath();
        if (! $realPath || ! function_exists('imagecreatefromstring') || ! function_exists('imagewebp')) {
            return (string) Storage::disk('public')->putFile($path, $file);
        }

        $raw = @file_get_contents($realPath);
        if ($raw === false) {
            return (string) Storage::disk('public')->putFile($path, $file);
        }

        $img = @imagecreatefromstring($raw);
        if (! $img) {
            return (string) Storage::disk('public')->putFile($path, $file);
        }

        // Corregir orientación EXIF en fotografías JPEG (iPhone / Safari)
        $ext = strtolower($file->getClientOriginalExtension() ?: '');
        if (in_array($ext, ['jpg', 'jpeg'], true) && function_exists('exif_read_data')) {
            $exif = @exif_read_data($realPath);
            $orientation = (int) ($exif['Orientation'] ?? 1);
            if ($orientation === 3) {
                $rotated = @imagerotate($img, 180, 0);
                if ($rotated) {
                    imagedestroy($img);
                    $img = $rotated;
                }
            } elseif ($orientation === 6) {
                $rotated = @imagerotate($img, -90, 0);
                if ($rotated) {
                    imagedestroy($img);
                    $img = $rotated;
                }
            } elseif ($orientation === 8) {
                $rotated = @imagerotate($img, 90, 0);
                if ($rotated) {
                    imagedestroy($img);
                    $img = $rotated;
                }
            }
        }

        $width = imagesx($img);
        $height = imagesy($img);

        if ($width > $maxWidth && $width > 0 && $height > 0) {
            $newWidth = $maxWidth;
            $newHeight = (int) round(($height * $newWidth) / $width);
            $resized = imagecreatetruecolor($newWidth, $newHeight);
            imagealphablending($resized, false);
            imagesavealpha($resized, true);
            imagecopyresampled($resized, $img, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
            imagedestroy($img);
            $img = $resized;
        }

        ob_start();
        imagewebp($img, null, $quality);
        $webpBinary = ob_get_clean();
        imagedestroy($img);

        if (! is_string($webpBinary) || $webpBinary === '') {
            return (string) Storage::disk('public')->putFile($path, $file);
        }

        $filename = uniqid('', true).'_'.time().'.webp';
        $fullPath = $path.'/'.$filename;
        Storage::disk('public')->put($fullPath, $webpBinary);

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
        $preserveExts = ['png', 'svg', 'ico', 'pdf', 'mp4', 'webm', 'mov', 'gif', 'woff2', 'woff', 'ttf', 'otf'];

        if ($preserveOriginalFormat || in_array($ext, $preserveExts, true)) {
            return (string) Storage::disk('public')->putFile($folder, $file);
        }

        try {
            return $this->uploadAndOptimize($file, $folder);
        } catch (\Throwable) {
            return (string) Storage::disk('public')->putFile($folder, $file);
        }
    }

    /**
     * Inspecciona el archivo guardado en el disco public y devuelve dimensiones, peso y extensión reales.
     *
     * @return array{size_bytes: int, width: int|null, height: int|null, mime_type: string|null, extension: string}
     */
    public function inspectStoredFile(string $diskPath): array
    {
        $absPath = storage_path('app/public/'.ltrim($diskPath, '/'));
        $size = is_file($absPath) ? (int) filesize($absPath) : 0;
        $ext = strtolower(pathinfo($diskPath, PATHINFO_EXTENSION) ?: '');
        $mime = is_file($absPath) ? (@mime_content_type($absPath) ?: null) : null;
        $width = null;
        $height = null;

        if (is_file($absPath) && in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true)) {
            $info = @getimagesize($absPath);
            if (is_array($info)) {
                $width = isset($info[0]) ? (int) $info[0] : null;
                $height = isset($info[1]) ? (int) $info[1] : null;
            }
        }

        return [
            'size_bytes' => $size,
            'width' => $width,
            'height' => $height,
            'mime_type' => $mime,
            'extension' => $ext,
        ];
    }
}
