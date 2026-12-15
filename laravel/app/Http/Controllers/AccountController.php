<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Support\Ids;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AccountController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();
        $studentSummary = null;

        if ($user->role === 'student') {
            $student = Student::where('user_id', Ids::object($user->id))->first();
            if ($student) {
                $personal = $student->personal_details ?? [];
                $studentSummary = [
                    'school_id_number' => $student->school_id_number,
                    'college' => $student->college,
                    'program' => $personal['program'] ?? null,
                    'year_level' => $student->year_level,
                    'phone_number' => $student->phone_number,
                ];
            }
        }

        return Inertia::render('Account', [
            'studentSummary' => $studentSummary,
        ]);
    }

    public function profile(Request $request)
    {
        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:150'],
        ]);
        $request->user()->update($data);

        return back()->with('success', 'Your profile has been updated.');
    }

    public function preferences(Request $request)
    {
        $data = $request->validate([
            'notification_refresh' => ['required', 'boolean'],
            'appointment_alerts' => ['sometimes', 'boolean'],
            'security_alerts' => ['sometimes', 'boolean'],
            'date_format' => ['sometimes', 'string', Rule::in(['MMM D, YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD', 'DD/MM/YYYY'])],
        ]);

        $request->user()->update([
            'preferences' => array_replace($request->user()->preferences ?? [], $data),
        ]);

        return back()->with('success', 'Your preferences have been saved.');
    }
}
