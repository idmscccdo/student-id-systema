<?php

namespace App\Http\Controllers\API;

use App\Models\IDCardTemplate;
use App\Models\Student;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class StudentController extends Controller
{
    // Get all students
    public function index()
    {
        $students = Student::all();
        return response()->json([
            'success' => true,
            'data' => $students
        ]);
    }

    // Get single student
    public function show($id)
    {
        $student = Student::findOrFail($id);
        return response()->json([
            'success' => true,
            'data' => $student
        ]);
    }

    // Create new student
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_number' => 'required|unique:students',
            'first_name' => 'required',
            'middle_name' => 'nullable',
            'last_name' => 'required',
            'birth_date' => 'required|date',
            'home_address' => 'required',
            'contact_number' => 'required',
            'email_address' => 'required|email|unique:students',
            'course' => 'nullable|string',
            'department' => 'required|string|in:College of Education,College of Arts & Sciences,College of Business and Management',
            'emergency_contact_name' => 'required',
            'emergency_contact_number' => 'required',
            'emergency_contact_address' => 'required',
        ]);

        $student = Student::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Student created successfully',
            'data' => $student
        ], 201);
    }

    // Update student
    public function update(Request $request, $id)
    {
        $student = Student::findOrFail($id);

        $validated = $request->validate([
            'id_number' => 'sometimes|unique:students,id_number,' . $id,
            'first_name' => 'sometimes',
            'middle_name' => 'sometimes|nullable',
            'last_name' => 'sometimes',
            'birth_date' => 'sometimes|date',
            'home_address' => 'sometimes',
            'contact_number' => 'sometimes',
            'email_address' => 'sometimes|email|unique:students,email_address,' . $id,
            'course' => 'sometimes|nullable|string',
            'department' => 'sometimes|string|in:College of Education,College of Arts & Sciences,College of Business and Management',
            'emergency_contact_name' => 'sometimes',
            'emergency_contact_number' => 'sometimes',
            'emergency_contact_address' => 'sometimes|nullable',
        ]);

        $student->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Student updated successfully',
            'data' => $student
        ]);
    }

    // Delete student
    public function destroy($id)
    {
        $student = Student::findOrFail($id);
        $student->delete();

        return response()->json([
            'success' => true,
            'message' => 'Student deleted successfully'
        ]);
    }
}   