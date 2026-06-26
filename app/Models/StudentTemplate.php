<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentTemplate extends Model
{
    protected $table = 'student_templates';

    protected $fillable = [
        'student_id_number',
        'front_placements',
        'back_placements',
    ];

    protected $casts = [
        'front_placements' => 'array',
        'back_placements' => 'array',
    ];
}
