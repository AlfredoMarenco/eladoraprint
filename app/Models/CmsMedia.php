<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsMedia extends Model
{
    protected $table = 'cms_media';

    protected $fillable = [
        'folder_id',
        'folder',
        'name',
        'original_name',
        'filename',
        'disk_path',
        'url',
        'mime_type',
        'extension',
        'file_type',
        'size_bytes',
        'width',
        'height',
        'alt_text',
        'description',
    ];

    protected $appends = ['full_url'];

    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
            'width' => 'integer',
            'height' => 'integer',
        ];
    }

    public function folderRelation()
    {
        return $this->belongsTo(CmsMediaFolder::class, 'folder_id');
    }

    public function getFullUrlAttribute(): string
    {
        $raw = (string) ($this->url ?? '');
        if ($raw === '') {
            return '';
        }

        if (str_starts_with($raw, 'http://') || str_starts_with($raw, 'https://')) {
            return $raw;
        }

        return url($raw);
    }
}
