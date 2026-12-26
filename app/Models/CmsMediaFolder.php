<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsMediaFolder extends Model
{
    protected $fillable = [
        'parent_id',
        'name',
        'slug',
        'sort_order',
        'is_system',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_system' => 'boolean',
        ];
    }

    public function parent()
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(self::class, 'parent_id')->orderBy('sort_order')->orderBy('name');
    }

    public function mediaItems()
    {
        return $this->hasMany(CmsMedia::class, 'folder_id');
    }
}
