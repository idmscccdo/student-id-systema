<?php

namespace App\Http\Controllers\API;

use App\Models\Student;
use App\Models\StudentMedia;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Storage;

class StudentMediaController extends Controller
{
    // Get student folder path
    private function getStudentFolder($student)
    {
        $folderName = $student->id_number . '_' . preg_replace('/[^a-zA-Z0-9]/', '_', $student->last_name);
        return 'img_students/' . $folderName;
    }

    // Save photo
    public function savePhoto(Request $request, $id)
    {
        try {
            $student = Student::findOrFail($id);
            $photoData = $request->input('photo');
            
            // Remove data URL prefix
            $photoData = preg_replace('/^data:image\/\w+;base64,/', '', $photoData);
            $photoData = base64_decode($photoData);
            
            $studentFolder = $this->getStudentFolder($student);
            $dateTime = now()->format('Y-m-d_H-i-s');
            $filename = 'photo_' . $dateTime . '.jpg';
            $path = $studentFolder . '/' . $filename;
            
            // Store file in public/img_students folder
            Storage::disk('public')->put($path, $photoData);
            
            // Keep previous photos active (don't deactivate) - just add new record
            // Create new media record
            $media = StudentMedia::create([
                'student_id' => $student->id,
                'media_type' => 'photo',
                'file_path' => $path,
                'file_name' => $filename,
                'file_size' => strlen($photoData),
                'mime_type' => 'image/jpeg',
                'is_active' => true,
                'capture_device' => $request->input('device', 'webcam'),
                'resolution' => $request->input('resolution', '1280x720'),
            ]);
            
            // Set this as active, previous remain in database but not active
            StudentMedia::where('student_id', $student->id)
                ->where('media_type', 'photo')
                ->where('id', '!=', $media->id)
                ->update(['is_active' => false]);
            
            return response()->json([
                'success' => true,
                'message' => 'Photo saved successfully',
                'data' => $media,
                'url' => Storage::disk('public')->url($path)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to save photo: ' . $e->getMessage()
            ], 500);
        }
    }
    
    // Save signature
    public function saveSignature(Request $request, $id)
    {
        try {
            $student = Student::findOrFail($id);
            $signatureData = $request->input('signature');
            
            $signatureData = preg_replace('/^data:image\/\w+;base64,/', '', $signatureData);
            $signatureData = base64_decode($signatureData);
            
            $studentFolder = $this->getStudentFolder($student);
            $dateTime = now()->format('Y-m-d_H-i-s');
            $filename = 'signature_' . $dateTime . '.png';
            $path = $studentFolder . '/' . $filename;
            
            Storage::disk('public')->put($path, $signatureData);
            
            // Create new media record
            $media = StudentMedia::create([
                'student_id' => $student->id,
                'media_type' => 'signature',
                'file_path' => $path,
                'file_name' => $filename,
                'file_size' => strlen($signatureData),
                'mime_type' => 'image/png',
                'is_active' => true,
                'pen_color' => $request->input('pen_color', '#000000'),
                'pen_width' => $request->input('pen_width', 2),
                'canvas_size' => $request->input('canvas_size', '800x400'),
            ]);
            
            // Set this as active, previous remain in database but not active
            StudentMedia::where('student_id', $student->id)
                ->where('media_type', 'signature')
                ->where('id', '!=', $media->id)
                ->update(['is_active' => false]);
            
            return response()->json([
                'success' => true,
                'message' => 'Signature saved successfully',
                'data' => $media,
                'url' => Storage::disk('public')->url($path)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to save signature: ' . $e->getMessage()
            ], 500);
        }
    }
    
    // Save barcode
    public function saveBarcode(Request $request, $id)
    {
        try {
            $student = Student::findOrFail($id);
            $barcodeData = $request->input('barcode');
            
            $barcodeData = preg_replace('/^data:image\/\w+;base64,/', '', $barcodeData);
            $barcodeData = base64_decode($barcodeData);
            
            $studentFolder = $this->getStudentFolder($student);
            $dateTime = now()->format('Y-m-d_H-i-s');
            $filename = 'barcode_' . $dateTime . '.png';
            $path = $studentFolder . '/' . $filename;
            
            Storage::disk('public')->put($path, $barcodeData);
            
            // Create new media record
            $media = StudentMedia::create([
                'student_id' => $student->id,
                'media_type' => 'barcode',
                'file_path' => $path,
                'file_name' => $filename,
                'file_size' => strlen($barcodeData),
                'mime_type' => 'image/png',
                'is_active' => true,
                'barcode_format' => $request->input('format', 'CODE128'),
                'barcode_width' => $request->input('width', 2),
                'barcode_height' => $request->input('height', 100),
                'show_text' => $request->input('show_text', true),
                'font_size' => $request->input('font_size', 16),
                'margin' => $request->input('margin', 10),
                'background_color' => $request->input('background', '#ffffff'),
                'line_color' => $request->input('line_color', '#000000'),
            ]);
            
            // Set this as active, previous remain in database but not active
            StudentMedia::where('student_id', $student->id)
                ->where('media_type', 'barcode')
                ->where('id', '!=', $media->id)
                ->update(['is_active' => false]);
            
            return response()->json([
                'success' => true,
                'message' => 'Barcode saved successfully',
                'data' => $media,
                'url' => Storage::disk('public')->url($path)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to save barcode: ' . $e->getMessage()
            ], 500);
        }
    }
    
    // Get all media for a student
    public function getMedia($id)
    {
        try {
            $student = Student::with('media')->findOrFail($id);
            
            // Get all media with full URLs
            $photos = $student->photos->map(function($photo) {
                return [
                    'id' => $photo->id,
                    'url' => Storage::disk('public')->url($photo->file_path),
                    'filename' => $photo->file_name,
                    'size' => $photo->file_size,
                    'date' => $photo->created_at,
                    'is_active' => $photo->is_active,
                    'capture_device' => $photo->capture_device,
                    'resolution' => $photo->resolution,
                ];
            });
            
            $signatures = $student->signatures->map(function($signature) {
                return [
                    'id' => $signature->id,
                    'url' => Storage::disk('public')->url($signature->file_path),
                    'filename' => $signature->file_name,
                    'size' => $signature->file_size,
                    'date' => $signature->created_at,
                    'is_active' => $signature->is_active,
                    'pen_color' => $signature->pen_color,
                    'pen_width' => $signature->pen_width,
                ];
            });
            
            $barcodes = $student->barcodes->map(function($barcode) {
                return [
                    'id' => $barcode->id,
                    'url' => Storage::disk('public')->url($barcode->file_path),
                    'filename' => $barcode->file_name,
                    'size' => $barcode->file_size,
                    'date' => $barcode->created_at,
                    'is_active' => $barcode->is_active,
                    'format' => $barcode->barcode_format,
                ];
            });
            
            return response()->json([
                'success' => true,
                'data' => [
                    'student' => [
                        'id' => $student->id,
                        'id_number' => $student->id_number,
                        'fullname' => $student->fullname,
                    ],
                    'photos' => $photos,
                    'signatures' => $signatures,
                    'barcodes' => $barcodes,
                    'active_photo' => $photos->firstWhere('is_active', true),
                    'active_signature' => $signatures->firstWhere('is_active', true),
                    'active_barcode' => $barcodes->firstWhere('is_active', true),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Student not found: ' . $e->getMessage()
            ], 404);
        }
    }
    
    // Delete specific media (old files remain in folder but removed from database)
    public function deleteMedia($id, $mediaId)
    {
        try {
            $media = StudentMedia::where('student_id', $id)->findOrFail($mediaId);
            
            // Only delete the database record, keep the file in folder
            $media->delete();
            
            return response()->json([
                'success' => true,
                'message' => 'Media record deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete media'
            ], 500);
        }
    }
    
    // Get history of all photos for a student
    public function getPhotoHistory($id)
    {
        try {
            $student = Student::findOrFail($id);
            $photos = $student->photos()->orderBy('created_at', 'desc')->get();
            
            return response()->json([
                'success' => true,
                'data' => $photos->map(function($photo) {
                    return [
                        'id' => $photo->id,
                        'url' => Storage::disk('public')->url($photo->file_path),
                        'filename' => $photo->file_name,
                        'date' => $photo->created_at,
                        'is_active' => $photo->is_active,
                    ];
                })
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get photo history'
            ], 500);
        }
    }
    
    // Set a specific photo as active
    public function setActivePhoto($id, $mediaId)
    {
        try {
            // Deactivate all photos for this student
            StudentMedia::where('student_id', $id)
                ->where('media_type', 'photo')
                ->update(['is_active' => false]);
            
            // Activate the selected photo
            $media = StudentMedia::where('student_id', $id)
                ->where('media_type', 'photo')
                ->findOrFail($mediaId);
            $media->is_active = true;
            $media->save();
            
            return response()->json([
                'success' => true,
                'message' => 'Active photo updated successfully',
                'data' => $media
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update active photo'
            ], 500);
        }
    }
}