<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CmsFormSubmission extends Model
{
    protected $fillable = [
        'cms_form_id',
        'payload',
        'contact_name',
        'contact_email',
        'contact_phone',
        'universe',
        'source_url',
        'status',
        'client_id',
        'opportunity_id',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
        ];
    }

    public function form()
    {
        return $this->belongsTo(CmsForm::class, 'cms_form_id');
    }

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function opportunity()
    {
        return $this->belongsTo(Opportunity::class);
    }
}
