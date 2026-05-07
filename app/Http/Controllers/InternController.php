<?php

namespace App\Http\Controllers;

use App\Models\Intern;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InternController extends Controller
{
    public function index()
    {
        return Inertia::render('Interns/Index', [
            'interns' => Intern::all()
        ]);
    }

    public function create()
    {
        return Inertia::render('Interns/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:interns,email',
            'phone' => 'nullable|string|max:20',
            'department' => 'nullable|string|max:255',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_active' => 'boolean',
            'target_hours' => 'required|integer|min:1|max:1000',
        ]);

        Intern::create($validated);
        return redirect()->route('interns.index');
    }

    public function show(Intern $intern)
    {
        $intern->load('timeRecords');
        
        return Inertia::render('Interns/Show', [
            'intern' => [
                'id' => $intern->id,
                'first_name' => $intern->first_name,
                'last_name' => $intern->last_name,
                'email' => $intern->email,
                'phone' => $intern->phone,
                'department' => $intern->department,
                'start_date' => $intern->start_date,
                'end_date' => $intern->end_date,
                'is_active' => $intern->is_active,
                'target_hours' => $intern->target_hours,
                'total_rendered_hours' => $intern->total_rendered_hours,
                'completion_percentage' => $intern->completion_percentage,
                'remaining_hours' => $intern->remaining_hours,
                'time_records' => $intern->timeRecords,
            ]
        ]);
    }

    public function edit(Intern $intern)
    {
        return Inertia::render('Interns/Edit', [
            'intern' => $intern
        ]);
    }

    public function update(Request $request, Intern $intern)
    {
        $validated = $request->validate([
            'first_name' => 'sometimes|string|max:255',
            'last_name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:interns,email,' . $intern->id,
            'phone' => 'nullable|string|max:20',
            'department' => 'nullable|string|max:255',
            'start_date' => 'sometimes|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_active' => 'boolean',
            'target_hours' => 'required|integer|min:1|max:1000',
        ]);

        $intern->update($validated);
        return redirect()->route('interns.index');
    }

    public function destroy(Intern $intern)
    {
        $intern->delete();
        return redirect()->route('interns.index');
    }
}
