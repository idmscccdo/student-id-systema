<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'id_number',
        'first_name',
        'middle_name',
        'last_name',
        'birth_date',
        'home_address',
        'contact_number',
        'email_address',
        'emergency_contact_name',
        'emergency_contact_number',
        'emergency_contact_address',
        'course',
        'department',
    ];

    protected $casts = [
        'birth_date' => 'date',
    ];

    protected $appends = [
        'fullname',
        'department',
    ];


    public function getFullnameAttribute()
    {
        return trim(implode(' ', array_filter([
            $this->first_name,
            $this->middle_name,
            $this->last_name,
        ])));
    }

    public function getDepartmentAttribute()
    {
        // Prefer explicit 'department' column if present, otherwise fall back to 'year_level'
        if (array_key_exists('department', $this->attributes) && !is_null($this->attributes['department'])) {
            return $this->attributes['department'];
        }

        if (array_key_exists('year_level', $this->attributes) && !is_null($this->attributes['year_level'])) {
            return $this->attributes['year_level'];
        }

        return null;
    }

    public function media()
    {
        return $this->hasMany(StudentMedia::class);
    }

    public function photos()
    {
        return $this->media()->where('media_type', 'photo');
    }

    public function signatures()
    {
        return $this->media()->where('media_type', 'signature');
    }

    public function barcodes()
    {
        return $this->media()->where('media_type', 'barcode');
    }
}
