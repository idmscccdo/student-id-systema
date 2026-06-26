<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\StudentTemplate;
use App\Models\IDCardTemplate;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class TemplateController extends Controller
{
    public function save(Request $request)
    {
        $data = $request->all();

        // Log incoming payload for debugging save issues (positions/styles)
        Log::info('student_template_save_payload', [
            'student_id' => $data['student_id_number'],
            'frontPlacements_count' => count($data['frontPlacements'] ?? []),
            'first_front_placement' => isset($data['frontPlacements'][0]) ? [
                'id' => $data['frontPlacements'][0]['id'],
                'label' => $data['frontPlacements'][0]['label'],
                'x' => $data['frontPlacements'][0]['x'],
                'y' => $data['frontPlacements'][0]['y'],
                'fontSize' => $data['frontPlacements'][0]['style']['fontSize'],
                'canvas_width' => $data['frontPlacements'][0]['canvas_width'] ?? null,
                'canvas_height' => $data['frontPlacements'][0]['canvas_height'] ?? null,
            ] : null,
        ]);

        $validator = Validator::make($data, [
            'student_id_number' => 'required|string',
            'frontPlacements' => 'nullable',
            'backPlacements' => 'nullable',
            'template_id' => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $studentIdNumber = $data['student_id_number'];
        $frontPlaceholders = $this->normalizePlaceholders($data['frontPlacements'] ?? null);
        $backPlaceholders = $this->normalizePlaceholders($data['backPlacements'] ?? null);

        // If none were provided, attempt to use template defaults
        if ((is_null($frontPlaceholders) || (is_array($frontPlaceholders) && count($frontPlaceholders) === 0)) && !empty($data['template_id'])) {
            $template = IDCardTemplate::find($data['template_id']);
            if ($template && $template->front_default_placements) {
                $frontPlaceholders = $template->front_default_placements;
                Log::info('loaded_front_default_placements', [
                    'student_id' => $studentIdNumber,
                    'template_id' => $data['template_id'],
                    'count' => count($frontPlaceholders),
                ]);
            }
        }

        if ((is_null($backPlaceholders) || (is_array($backPlaceholders) && count($backPlaceholders) === 0)) && !empty($data['template_id'])) {
            $template = $template ?? IDCardTemplate::find($data['template_id']);
            if ($template && $template->back_default_placements) {
                $backPlaceholders = $template->back_default_placements;
                Log::info('loaded_back_default_placements', [
                    'student_id' => $studentIdNumber,
                    'template_id' => $data['template_id'],
                    'count' => count($backPlaceholders),
                ]);
            }
        }

        Log::info('normalized_front_placements', [
            'first_placement' => isset($frontPlaceholders[0]) ? [
                'id' => $frontPlaceholders[0]['id'],
                'label' => $frontPlaceholders[0]['label'],
                'x' => $frontPlaceholders[0]['x'],
                'y' => $frontPlaceholders[0]['y'],
                'fontSize' => $frontPlaceholders[0]['style']['fontSize'],
                'canvas_width' => $frontPlaceholders[0]['canvas_width'] ?? null,
                'canvas_height' => $frontPlaceholders[0]['canvas_height'] ?? null,
            ] : null,
        ]);

        $record = StudentTemplate::updateOrCreate(
            ['student_id_number' => $studentIdNumber],
            [
                'front_placements' => $frontPlaceholders,
                'back_placements' => $backPlaceholders,
            ]
        );

        return response()->json(['success' => true, 'message' => 'Saved template for student', 'data' => $record]);
    }

    protected function normalizePlaceholders($value)
    {
        if (is_null($value)) {
            return null;
        }

        if (is_array($value)) {
            return $value;
        }

        if (is_string($value)) {
            $decoded = json_decode($value, true);
            return is_array($decoded) ? $decoded : null;
        }

        return null;
    }

    public function show($studentIdNumber)
    {
        $record = StudentTemplate::where('student_id_number', $studentIdNumber)->first();
        if (!$record) {
            return response()->json(['success' => false, 'message' => 'No saved template'], 404);
        }

        Log::info('student_template_retrieved', [
            'student_id' => $studentIdNumber,
            'front_count' => count($record->front_placements ?? []),
            'first_front' => isset($record->front_placements[0]) ? [
                'x' => $record->front_placements[0]['x'] ?? null,
                'y' => $record->front_placements[0]['y'] ?? null,
                'fontSize' => $record->front_placements[0]['style']['fontSize'] ?? null,
                'canvas_width' => $record->front_placements[0]['canvas_width'] ?? null,
                'canvas_height' => $record->front_placements[0]['canvas_height'] ?? null,
            ] : null,
        ]);

        return response()->json(['success' => true, 'data' => $record]);
    }

    public function setDefaultFromStudent(Request $request, $templateId)
    {
        $validator = Validator::make($request->all(), [
            'student_id_number' => 'required|string',
            'front_placements' => 'nullable',
            'back_placements' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        try {
            $frontDefaults = $this->normalizePlaceholders($request->input('front_placements'));
            $backDefaults = $this->normalizePlaceholders($request->input('back_placements'));

            $studentTemplate = null;
            if (empty($frontDefaults) || empty($backDefaults)) {
                $studentTemplate = StudentTemplate::where('student_id_number', $request->student_id_number)->first();
                if (!$studentTemplate) {
                    return response()->json(['success' => false, 'message' => 'Student template not found'], 404);
                }
            }

            if (empty($frontDefaults)) {
                $frontDefaults = $studentTemplate->front_placements;
            }
            if (empty($backDefaults)) {
                $backDefaults = $studentTemplate->back_placements;
            }

            if (!is_array($frontDefaults) || !is_array($backDefaults)) {
                return response()->json(['success' => false, 'message' => 'Invalid default placement payload'], 422);
            }

            // Get the ID Card Template
            $template = IDCardTemplate::findOrFail($templateId);

            // Update the template with current placements as defaults
            $template->update([
                'front_default_placements' => $frontDefaults,
                'back_default_placements' => $backDefaults,
                'default_source_student_id' => $request->student_id_number,
            ]);

            Log::info('template_default_placements_updated', [
                'template_id' => $templateId,
                'student_id' => $request->student_id_number,
                'front_default_placements_count' => count($frontDefaults ?? []),
                'back_default_placements_count' => count($backDefaults ?? []),
                'source' => $request->has('front_placements') || $request->has('back_placements') ? 'current_template' : 'student_saved_template',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Default positions set successfully from student template',
                'data' => $template
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $ex) {
            return response()->json(['success' => false, 'message' => 'Template not found'], 404);
        } catch (\Exception $ex) {
            Log::error('Failed to set default placements: ' . $ex->getMessage());
            return response()->json(['success' => false, 'message' => 'Failed to set default positions'], 500);
        }
    }
}
