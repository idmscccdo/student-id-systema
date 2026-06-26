<?php

namespace App\Http\Controllers\API;

use App\Models\IDCardTemplate;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class TemplateConfigurationController extends Controller
{
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'front_placeholders' => 'nullable',
            'back_placeholders' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors(),
            ], 422);
        }

        $template = IDCardTemplate::findOrFail($id);


        $frontPlaceholders = $this->normalizePlaceholders($request->front_placeholders);
        $backPlaceholders = $this->normalizePlaceholders($request->back_placeholders);

        DB::transaction(function () use ($template, $frontPlaceholders, $backPlaceholders) {
            $template->front_placeholders = $frontPlaceholders;
            $template->back_placeholders = $backPlaceholders;
            $template->save();
        });

        return response()->json([
            'success' => true,
            'message' => 'Template configuration saved successfully',
            'data' => [
                'front_placeholders' => $frontPlaceholders,
                'back_placeholders' => $backPlaceholders,
            ],
        ]);
    }

    protected function normalizePlaceholders($value): array
    {
        if (is_array($value)) {
            return $value;
        }

        if (is_string($value)) {
            $decoded = json_decode($value, true);
            return is_array($decoded) ? $decoded : [];
        }

        return [];
    }

    // placeholders are saved directly into the template record JSON columns
}
