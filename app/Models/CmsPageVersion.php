<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CmsPageVersion extends Model
{
    protected $fillable = [
        'page_id',
        'version_label',
        'blocks',
        'meta',
        'is_published_snapshot',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'blocks' => 'array',
            'meta' => 'array',
            'is_published_snapshot' => 'boolean',
        ];
    }

    public function page(): BelongsTo
    {
        return $this->belongsTo(Page::class);
    }
}
