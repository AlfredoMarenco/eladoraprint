<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsForm extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'description',
        'fields',
        'submit_label',
        'confirmation_message',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'fields' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function submissions()
    {
        return $this->hasMany(CmsFormSubmission::class)->latest();
    }
}
