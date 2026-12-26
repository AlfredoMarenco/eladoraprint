<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsTemplate extends Model
{
    protected $fillable = [
        'name',
        'type',
        'category',
        'description',
        'payload',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
        ];
    }
}
