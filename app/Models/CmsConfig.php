<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsConfig extends Model
{
    protected $fillable = [
        'section',
        'draft_data',
        'published_data',
        'has_unpublished_changes',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'draft_data' => 'array',
            'published_data' => 'array',
            'has_unpublished_changes' => 'boolean',
            'published_at' => 'datetime',
        ];
    }
}
