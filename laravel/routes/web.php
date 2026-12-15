<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AlertController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\Api\AcademicProgramController;
use App\Http\Controllers\Api\PsgcController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\CounselorAnalyticsController;
use App\Http\Controllers\CounselorCaseController;
use App\Http\Controllers\CounselorScheduleController;
use App\Http\Controllers\PersonalInformationController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ScheduleController;
use App\Http\Controllers\SessionNoteController;
use App\Http\Controllers\StudentDashboardController;
use App\Http\Controllers\TestingRequestController;
use App\Http\Controllers\WalkInQueueController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route(auth()->check() ? 'dashboard' : 'login'));
Route::middleware(['auth', 'auth.session'])->group(function () {
    Route::get('/dashboard', fn () => redirect()->route(match (auth()->user()->role) {
        'student' => 'student.dashboard', 'faculty' => 'testing.index', 'staff' => 'queue.index',
        'counselor' => 'counselor.dashboard', 'admin', 'super_admin' => 'admin.index', default => abort(403),
    }))->name('dashboard');
    Route::get('/account', [AccountController::class, 'show'])->name('account');
    Route::patch('/account/profile', [AccountController::class, 'profile'])->name('account.profile');
    Route::patch('/account/preferences', [AccountController::class, 'preferences'])->name('account.preferences');
    Route::get('/alerts', [AlertController::class, 'index'])->name('alerts.index');
    Route::get('/analytics', [AnalyticsController::class, 'index'])
        ->middleware(['role:counselor', 'permission:notes.manage'])
        ->name('analytics');
    Route::get('/schedule', [ScheduleController::class, 'index'])
        ->middleware(['role:counselor', 'permission:appointments.manage'])
        ->name('schedule');
    Route::patch('/alerts/mark-all-read', [AlertController::class, 'markAll'])->name('alerts.mark-all-read');
    Route::patch('/alerts/{alert}', [AlertController::class, 'update'])->name('alerts.update');
    Route::get('/notifications', fn () => redirect()->route('alerts.index'))->name('notifications.index');

    Route::get('/api/programs', [AcademicProgramController::class, 'index'])->name('api.programs.index');
    Route::get('/api/psgc/provinces', [PsgcController::class, 'provinces'])->name('api.psgc.provinces');
    Route::get('/api/psgc/cities-municipalities', [PsgcController::class, 'citiesMunicipalities'])->name('api.psgc.cities');
    Route::get('/api/psgc/barangays', [PsgcController::class, 'barangays'])->name('api.psgc.barangays');

    Route::middleware('role:student')->group(function () {
        Route::get('/student/dashboard', StudentDashboardController::class)->name('student.dashboard');
        Route::get('/personal-information', [PersonalInformationController::class, 'edit'])->middleware('permission:intake.manage')->name('personal-information.edit');
        Route::post('/personal-information', [PersonalInformationController::class, 'store'])->middleware('permission:intake.manage')->name('personal-information.store');
        Route::get('/intake', [PersonalInformationController::class, 'edit'])->middleware('permission:intake.manage')->name('intake.edit');
        Route::post('/intake', [PersonalInformationController::class, 'store'])->middleware('permission:intake.manage')->name('intake.store');
        Route::get('/appointments', [AppointmentController::class, 'index'])->middleware('permission:appointments.book')->name('appointments.index');
        Route::get('/appointments/request', [AppointmentController::class, 'wizard'])->middleware('permission:appointments.book')->name('appointments.request');
        Route::post('/appointments', [AppointmentController::class, 'store'])->middleware(['permission:appointments.book', 'throttle:10,1'])->name('appointments.store');
        Route::post('/walk-in', [AppointmentController::class, 'walkIn'])->middleware(['permission:appointments.book', 'throttle:2,1'])->name('walkin.join');
    });
    Route::middleware('role:student|faculty|staff')->group(function () {
        Route::post('/testing', [TestingRequestController::class, 'store'])->middleware(['permission:testing.request|testing.manage', 'throttle:10,1'])->name('testing.store');
    });
    Route::get('/testing', [TestingRequestController::class, 'index'])->middleware(['role:student|faculty|staff', 'permission:testing.request|testing.manage'])->name('testing.index');
    Route::get('/appointments/{appointment}/pdf', [AppointmentController::class, 'exportPdf'])->name('appointments.pdf');
    Route::middleware('role:staff')->group(function () {
        Route::get('/queue', [WalkInQueueController::class, 'index'])->middleware('permission:queue.manage')->name('queue.index');
        Route::post('/queue', [WalkInQueueController::class, 'store'])->middleware(['permission:queue.manage', 'throttle:10,1'])->name('queue.store');
        Route::patch('/testing/{testing}', [TestingRequestController::class, 'update'])->middleware('permission:testing.manage')->name('testing.update');
        Route::get('/api/counselors/{counselor}/schedule', [CounselorScheduleController::class, 'showForStaff'])->middleware('permission:queue.manage')->name('counselor.schedule.staff');
        Route::get('/api/counseling-sessions', [SessionNoteController::class, 'operationalSessions'])->middleware('permission:queue.manage')->name('sessions.operational');
    });
    Route::get('/reports', [ReportController::class, 'index'])->middleware(['role:staff|admin|super_admin', 'permission:reports.view'])->name('reports.index');
    Route::patch('/appointments/{appointment}', [AppointmentController::class, 'update'])->middleware(['role:student|staff|counselor'])->name('appointments.update');
    Route::middleware('role:counselor')->group(function () {
        Route::get('/counselor', [SessionNoteController::class, 'dashboard'])->middleware('permission:appointments.manage')->name('counselor.dashboard');
        Route::get('/counselor/cases', [CounselorCaseController::class, 'index'])->middleware('permission:notes.manage')->name('counselor.cases.index');
        Route::get('/counselor/cases/{case}', [CounselorCaseController::class, 'show'])->middleware('permission:notes.manage')->name('counselor.cases.show');
        Route::get('/counselor/analytics', [CounselorAnalyticsController::class, 'index'])->middleware('permission:notes.manage')->name('counselor.analytics');
        Route::get('/counselor/appointments/{appointment}/notes', [SessionNoteController::class, 'show'])
            ->middleware(['permission:notes.manage', 'can.read.session.notes:appointment,read'])
            ->name('notes.show');
        Route::get('/api/cases/{case}', [SessionNoteController::class, 'caseDetails'])
            ->middleware(['permission:notes.manage', 'can.read.session.notes:case,read'])
            ->name('cases.show');
        Route::get('/counselor/reports/sessions', [ReportController::class, 'counselorSessions'])->middleware('permission:notes.manage')->name('counselor.reports.sessions');
        Route::get('/counselor/schedule', fn () => redirect()->route('schedule'))->middleware('permission:appointments.manage')->name('counselor.schedule');
        Route::get('/api/counselor/schedule', [CounselorScheduleController::class, 'showMine'])->middleware('permission:appointments.manage')->name('counselor.schedule.show');
        Route::put('/api/counselor/schedule', [CounselorScheduleController::class, 'update'])->middleware('permission:appointments.manage')->name('counselor.schedule.update');
        Route::put('/counselor/appointments/{appointment}/notes', [SessionNoteController::class, 'store'])
            ->middleware(['permission:notes.manage', 'can.read.session.notes:appointment,write'])->name('notes.store');
        Route::post('/api/cases/{case}/close', [SessionNoteController::class, 'closeCase'])->middleware('permission:notes.manage')->name('cases.close');
        Route::post('/api/cases/{case}/follow-up', [SessionNoteController::class, 'scheduleFollowUp'])->middleware('permission:notes.manage')->name('cases.follow-up');
        Route::get('/api/cases/{case}/follow-up-slots', [CounselorCaseController::class, 'followUpSlots'])->middleware('permission:notes.manage')->name('cases.follow-up-slots');
        Route::patch('/availability', [AdminController::class, 'availability'])->name('availability.update');
    });
    Route::middleware('role:admin|super_admin')->group(function () {
        Route::get('/admin', [AdminController::class, 'index'])->middleware('permission:users.manage')->name('admin.index');
        Route::post('/admin/users', [AdminController::class, 'store'])->middleware('permission:users.manage')->name('admin.store');
        Route::patch('/admin/users/{user}', [AdminController::class, 'update'])->middleware('permission:users.manage')->name('admin.update');
        Route::patch('/admin/roles/{role}', [AdminController::class, 'permissions'])->middleware('permission:roles.manage')->name('admin.permissions');
    });
});
require __DIR__.'/auth.php';
