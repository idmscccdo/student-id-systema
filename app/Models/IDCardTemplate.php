<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class IDCardTemplate extends Model
{
    use HasFactory;

    protected $table = 'id_card_templates';

    protected $fillable = [
        'name',
        'description',
        'front_image_path',
        'back_image_path',
        'front_placeholders',
        'back_placeholders',
        'front_default_placements',
        'back_default_placements',
        'default_source_student_id',
        'width',
        'height',
        'orientation',
        'is_default',
        'is_active',
        'created_by',
        'updated_by'
    ];

    protected $casts = [
        'front_placeholders' => 'array',  // This automatically converts JSON to array
        'back_placeholders' => 'array',   // This automatically converts JSON to array
        'front_default_placements' => 'array',
        'back_default_placements' => 'array',
        'default_source_student_id' => 'string',
        'is_default' => 'boolean',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeDefault($query)
    {
        return $query->where('is_default', true);
    }
}