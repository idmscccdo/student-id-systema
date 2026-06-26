<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentMedia extends Model
{
    use HasFactory;

    protected $table = 'student_media';

    protected $fillable = [
        'student_id',
        'media_type',
        'file_path',
        'file_name',
        'file_size',
        'mime_type',
        'is_active',
        // Photo fields
        'capture_device',
        'resolution',
        // Signature fields
        'pen_color',
        'pen_width',
        'canvas_size',
        // Barcode fields
        'barcode_format',
        'barcode_width',
        'barcode_height',
        'show_text',
        'font_size',
        'margin',
        'background_color',
        'line_color',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'show_text' => 'boolean',
        'file_size' => 'integer',
        'pen_width' => 'integer',
        'barcode_width' => 'integer',
        'barcode_height' => 'integer',
        'font_size' => 'integer',
        'margin' => 'integer',
    ];

    // Relationships
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    // Accessor for full URL
    public function getFileUrlAttribute()
    {
        if ($this->file_path) {
            return asset('storage/' . $this->file_path);
        }
        return null;
    }

    // Scopes for media types
    public function scopePhotos($query)
    {
        return $query->where('media_type', 'photo');
    }

    public function scopeSignatures($query)
    {
        return $query->where('media_type', 'signature');
    }

    public function scopeBarcodes($query)
    {
        return $query->where('media_type', 'barcode');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope a query to a given student ID.
     *
     * Usage: StudentMedia::forStudent($studentId)->get();
     */
    public function scopeForStudent($query, $studentId)
    {
        return $query->where('student_id', $studentId);
    }
}