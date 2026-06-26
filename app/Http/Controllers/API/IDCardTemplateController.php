<?php

namespace App\Http\Controllers\API;

use App\Models\IDCardTemplate;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class IDCardTemplateController extends Controller
{
    public function index()
    {
        try {
            // REMOVED: ->active() scope to show ALL templates (both active and inactive)
            $templates = IDCardTemplate::orderBy('is_default', 'desc')
                ->orderBy('created_at', 'desc')
                ->get();
            
            return response()->json([
                'success' => true,
                'data' => $templates->map(function($template) {
                    return [
                        'id' => $template->id,
                        'name' => $template->name,
                        'description' => $template->description,
                        'front_image_url' => $template->front_image_path ? Storage::url($template->front_image_path) : null,
                        'back_image_url' => $template->back_image_path ? Storage::url($template->back_image_path) : null,
                        'front_placeholders' => $template->front_placeholders ?? [],
                        'back_placeholders' => $template->back_placeholders ?? [],
                        'front_default_placements' => $template->front_default_placements ?? [],
                        'back_default_placements' => $template->back_default_placements ?? [],
                        'default_source_student_id' => $template->default_source_student_id,
                        'width' => $template->width,
                        'height' => $template->height,
                        'orientation' => $template->orientation,
                        'is_default' => $template->is_default,
                        'status' => $template->is_active ? 'Active' : 'Inactive',
                        'is_active' => $template->is_active,
                        'created_at' => $template->created_at,
                    ];
                })
            ]);
        } catch (\Exception $ex) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch templates'
            ], 500);
        }
    }

    public function show($id)
    {
        try {
            // Keep active scope for showing a single template (only active ones)
            // Or remove it if you want to show inactive templates too
            $template = IDCardTemplate::active()->findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $template->id,
                    'name' => $template->name,
                    'description' => $template->description,
                    'front_image_url' => $template->front_image_path ? Storage::url($template->front_image_path) : null,
                    'back_image_url' => $template->back_image_path ? Storage::url($template->back_image_path) : null,
                    'front_placeholders' => $template->front_placeholders ?? [],
                    'back_placeholders' => $template->back_placeholders ?? [],
                    'front_default_placements' => $template->front_default_placements ?? [],
                    'back_default_placements' => $template->back_default_placements ?? [],
                    'default_source_student_id' => $template->default_source_student_id,
                    'width' => $template->width,
                    'height' => $template->height,
                    'orientation' => $template->orientation,
                    'is_default' => $template->is_default,
                    'status' => $template->is_active ? 'Active' : 'Inactive',
                    'is_active' => $template->is_active,
                    'created_at' => $template->created_at,
                ]
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $ex) {
            return response()->json([
                'success' => false,
                'message' => 'Template not found'
            ], 404);
        } catch (\Exception $ex) {
            \Log::error('Template fetch failed: ' . $ex->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch template'
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|string|in:Active,Inactive',
            'front_image' => 'required|image|mimes:png,jpg,jpeg|max:2048',
            'back_image' => 'nullable|image|mimes:png,jpg,jpeg|max:2048',
            'width' => 'nullable|string',
            'height' => 'nullable|string',
            'orientation' => 'nullable|in:landscape,portrait',
            'is_default' => 'boolean',
            'front_placeholders' => 'nullable',
            'back_placeholders' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $frontPath = $request->file('front_image')->store('templates/front', 'public');
            $frontUrl = Storage::url($frontPath);

            $backPath = null;
            $backUrl = null;
            if ($request->hasFile('back_image')) {
                $backPath = $request->file('back_image')->store('templates/back', 'public');
                $backUrl = Storage::url($backPath);
            }

            if ($request->is_default) {
                IDCardTemplate::where('is_default', true)->update(['is_default' => false]);
            }

            // Handle placeholders - convert to JSON if they exist
            $frontPlaceholders = null;
            if ($request->has('front_placeholders')) {
                $frontPlaceholders = is_array($request->front_placeholders)
                    ? json_encode($request->front_placeholders)
                    : $request->front_placeholders;
            }

            $backPlaceholders = null;
            if ($request->has('back_placeholders')) {
                $backPlaceholders = is_array($request->back_placeholders)
                    ? json_encode($request->back_placeholders)
                    : $request->back_placeholders;
            }

            $template = new IDCardTemplate();
            $template->name = $request->name;
            $template->description = $request->description;
            $template->front_image_path = $frontPath;
            $template->back_image_path = $backPath;
            $template->width = $request->width ?? '85.6mm';
            $template->height = $request->height ?? '54mm';
            $template->orientation = $request->orientation ?? 'landscape';
            $template->is_default = $request->is_default ?? false;
            $template->is_active = $request->status === 'Active' ? true : false;
            $template->created_by = auth()->id();
            $template->front_placeholders = $frontPlaceholders;
            $template->back_placeholders = $backPlaceholders;

            $template->save();

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Template created successfully',
                'data' => [
                    'id' => $template->id,
                    'name' => $template->name,
                    'description' => $template->description,
                    'front_image_url' => $frontUrl,
                    'back_image_url' => $backUrl,
                    'width' => $template->width,
                    'height' => $template->height,
                    'orientation' => $template->orientation,
                    'is_default' => $template->is_default,
                    'status' => $template->is_active ? 'Active' : 'Inactive',
                    'is_active' => $template->is_active,
                    'created_at' => $template->created_at,
                ]
            ], 201);

        } catch (\Exception $ex) {
            DB::rollBack();
            \Log::error('Template creation failed: ' . $ex->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Server error while creating template: ' . $ex->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|string|in:Active,Inactive',
            'front_image' => 'nullable|image|mimes:png,jpg,jpeg|max:2048',
            'back_image' => 'nullable|image|mimes:png,jpg,jpeg|max:2048',
            'width' => 'nullable|string',
            'height' => 'nullable|string',
            'orientation' => 'nullable|in:landscape,portrait',
            'is_default' => 'boolean',
            'front_placeholders' => 'nullable',
            'back_placeholders' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $template = IDCardTemplate::findOrFail($id);

            // Update basic fields
            $template->name = $request->name;
            $template->description = $request->description;
            $template->width = $request->width ?? $template->width;
            $template->height = $request->height ?? $template->height;
            $template->orientation = $request->orientation ?? $template->orientation;
            $template->is_active = $request->status === 'Active' ? true : false;

            // Handle front image update
            if ($request->hasFile('front_image')) {
                if ($template->front_image_path && Storage::disk('public')->exists($template->front_image_path)) {
                    Storage::disk('public')->delete($template->front_image_path);
                }
                $frontPath = $request->file('front_image')->store('templates/front', 'public');
                $template->front_image_path = $frontPath;
            }

            // Handle back image update
            if ($request->hasFile('back_image')) {
                if ($template->back_image_path && Storage::disk('public')->exists($template->back_image_path)) {
                    Storage::disk('public')->delete($template->back_image_path);
                }
                $backPath = $request->file('back_image')->store('templates/back', 'public');
                $template->back_image_path = $backPath;
            }

            // Handle placeholders
            if ($request->has('front_placeholders')) {
                $frontPlaceholders = is_array($request->front_placeholders)
                    ? json_encode($request->front_placeholders)
                    : $request->front_placeholders;
                $template->front_placeholders = $frontPlaceholders;
            }

            if ($request->has('back_placeholders')) {
                $backPlaceholders = is_array($request->back_placeholders)
                    ? json_encode($request->back_placeholders)
                    : $request->back_placeholders;
                $template->back_placeholders = $backPlaceholders;
            }

            // Handle is_default
            if ($request->is_default && !$template->is_default) {
                IDCardTemplate::where('is_default', true)->update(['is_default' => false]);
                $template->is_default = true;
            } elseif (!$request->is_default && $template->is_default) {
                $template->is_default = false;
            }

            $template->save();
            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Template updated successfully',
                'data' => [
                    'id' => $template->id,
                    'name' => $template->name,
                    'description' => $template->description,
                    'front_image_url' => $template->front_image_path ? Storage::url($template->front_image_path) : null,
                    'back_image_url' => $template->back_image_path ? Storage::url($template->back_image_path) : null,
                    'front_placeholders' => $template->front_placeholders ?? [],
                    'back_placeholders' => $template->back_placeholders ?? [],
                    'front_default_placements' => $template->front_default_placements ?? [],
                    'back_default_placements' => $template->back_default_placements ?? [],
                    'width' => $template->width,
                    'height' => $template->height,
                    'orientation' => $template->orientation,
                    'is_default' => $template->is_default,
                    'status' => $template->is_active ? 'Active' : 'Inactive',
                    'is_active' => $template->is_active,
                    'created_at' => $template->created_at,
                ]
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $ex) {
            return response()->json([
                'success' => false,
                'message' => 'Template not found'
            ], 404);
        } catch (\Exception $ex) {
            DB::rollBack();
            \Log::error('Template update failed: ' . $ex->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Server error while updating template: ' . $ex->getMessage()
            ], 500);
        }
    }

    /**
     * Activate a template
     */
    public function activate($id)
    {
        try {
            $template = IDCardTemplate::findOrFail($id);
            
            // If template is already active
            if ($template->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Template is already active'
                ], 400);
            }

            $template->is_active = true;
            $template->save();

            return response()->json([
                'success' => true,
                'message' => 'Template activated successfully',
                'data' => [
                    'id' => $template->id,
                    'name' => $template->name,
                    'status' => 'Active',
                    'is_active' => $template->is_active,
                ]
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $ex) {
            return response()->json([
                'success' => false,
                'message' => 'Template not found'
            ], 404);
        } catch (\Exception $ex) {
            \Log::error('Template activation failed: ' . $ex->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to activate template: ' . $ex->getMessage()
            ], 500);
        }
    }

    /**
     * Deactivate a template
     */
    public function deactivate($id)
    {
        try {
            $template = IDCardTemplate::findOrFail($id);
            
            // If template is already inactive
            if (!$template->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Template is already inactive'
                ], 400);
            }

            // Check if this is the default template
            if ($template->is_default) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot deactivate the default template. Please set another template as default first.'
                ], 400);
            }

            $template->is_active = false;
            $template->save();

            return response()->json([
                'success' => true,
                'message' => 'Template deactivated successfully',
                'data' => [
                    'id' => $template->id,
                    'name' => $template->name,
                    'status' => 'Inactive',
                    'is_active' => $template->is_active,
                ]
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $ex) {
            return response()->json([
                'success' => false,
                'message' => 'Template not found'
            ], 404);
        } catch (\Exception $ex) {
            \Log::error('Template deactivation failed: ' . $ex->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to deactivate template: ' . $ex->getMessage()
            ], 500);
        }
    }

    public function setDefault(Request $request, $id)
    {
        try {
            $template = IDCardTemplate::findOrFail($id);

            // Ensure template is active before setting as default
            if (!$template->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot set inactive template as default. Please activate the template first.'
                ], 400);
            }

            IDCardTemplate::where('is_default', true)->update(['is_default' => false]);

            $template->is_default = true;
            $template->save();

            return response()->json([
                'success' => true,
                'message' => 'Template set as default'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $ex) {
            return response()->json([
                'success' => false,
                'message' => 'Template not found'
            ], 404);
        } catch (\Exception $ex) {
            \Log::error('Set default template failed: ' . $ex->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to set default template'
            ], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $template = IDCardTemplate::findOrFail($id);

            // Prevent deletion of default template
            if ($template->is_default) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot delete the default template. Please set another template as default first.'
                ], 400);
            }

            // Delete stored image files if they exist
            try {
                if ($template->front_image_path && Storage::disk('public')->exists($template->front_image_path)) {
                    Storage::disk('public')->delete($template->front_image_path);
                }
                if ($template->back_image_path && Storage::disk('public')->exists($template->back_image_path)) {
                    Storage::disk('public')->delete($template->back_image_path);
                }
            } catch (\Exception $ex) {
                \Log::warning('Failed to delete template image files: ' . $ex->getMessage());
            }

            $template->delete();

            return response()->json([
                'success' => true,
                'message' => 'Template deleted successfully'
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $ex) {
            return response()->json([
                'success' => false,
                'message' => 'Template not found'
            ], 404);
        } catch (\Exception $ex) {
            \Log::error('Template delete failed: ' . $ex->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete template'
            ], 500);
        }
    }
}