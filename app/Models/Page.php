<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Page extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'seo_title',
        'seo_description',
        'og_image_url',
        'noindex',
        'content',
        'draft_blocks',
        'published_blocks',
        'is_published',
        'has_unpublished_changes',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'content' => 'array',
            'draft_blocks' => 'array',
            'published_blocks' => 'array',
            'is_published' => 'boolean',
            'has_unpublished_changes' => 'boolean',
            'noindex' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function versions(): HasMany
    {
        return $this->hasMany(CmsPageVersion::class)->latest('id');
    }
}
