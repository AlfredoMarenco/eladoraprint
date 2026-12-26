<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsDivision extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'subtitle',
        'intro_text',
        'description',
        'icon_name',
        'logo_url',
        'cover_image_url',
        'gallery',
        'services_list',
        'cta_label',
        'cta_url',
        'sort_order',
        'is_visible',
        'draft_data',
        'has_unpublished_changes',
    ];

    protected function casts(): array
    {
        return [
            'gallery' => 'array',
            'services_list' => 'array',
            'sort_order' => 'integer',
            'is_visible' => 'boolean',
            'draft_data' => 'array',
            'has_unpublished_changes' => 'boolean',
        ];
    }
}
