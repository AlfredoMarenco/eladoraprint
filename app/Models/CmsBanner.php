<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsBanner extends Model
{
    protected $fillable = [
        'title',
        'subtitle',
        'banner_type',
        'image_url',
        'cta_label',
        'cta_url',
        'bg_color',
        'text_color',
        'button_color',
        'placement',
        'show_desktop',
        'show_tablet',
        'show_mobile',
        'starts_at',
        'ends_at',
        'is_active',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'show_desktop' => 'boolean',
            'show_tablet' => 'boolean',
            'show_mobile' => 'boolean',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
