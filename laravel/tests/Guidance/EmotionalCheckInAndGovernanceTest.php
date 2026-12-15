<?php

namespace Tests\Guidance;

use App\Models\Appointment;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

class EmotionalCheckInAndGovernanceTest extends GuidanceTestCase
{
    public function test_emotional_checkin_persists_and_respects_staff_vs_counselor_privacy(): void
    {
        $studentUser = $this->user('student');
        $student = $this->student($studentUser);
        $staff = $this->user('staff');
        $counselor = $this->user('counselor', ['college_codes' => ['CAS'], 'on_duty' => true, 'available' => true]);

        $this->actingAs($studentUser)->post('/appointments', [
            'channel' => 'face_to_face',
            'scheduled_date' => '2026-10-06',
            'scheduled_time' => '10:00',
            'emotional_mood' => 'distressed',
            'urgency_preference' => 'asap',
            'reason' => 'Feeling very overwhelmed with exams and personal stress',
            'expectations' => 'Talk through coping strategies',
            'average_sleep' => 'Less than 5 hours',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $appointment = Appointment::firstOrFail();
        $this->assertSame('urgent', $appointment->priority);
        $this->assertSame('distressed', $appointment->emotional_checkin['mood']);

        // Staff sees priority scheduling flag, NOT clinical mood label or mood string
        $this->actingAs($staff)->get('/queue?stage=priority')->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->component('Staff/WalkInQueue')
                ->has('appointments.data', 1)
                ->where('appointments.data.0.priority', 'urgent')
                ->where('appointments.data.0.emotional_checkin.is_priority', true)
                ->missing('appointments.data.0.emotional_checkin.mood')
                ->missing('appointments.data.0.emotional_checkin.label')
                ->where('metrics.priority_count', 1)
        );

        // Staff assigns counselor
        $this->actingAs($staff)->patch('/appointments/'.$appointment->id, [
            'action' => 'assign',
            'version' => 1,
            'counselor_id' => (string) $counselor->id,
        ])->assertRedirect()->assertSessionHasNoErrors();

        // Counselor sees full emotional check-in + student review profile
        $this->actingAs($counselor)->get('/counselor')->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->component('Counselor/Dashboard')
                ->has('appointments.data', 1)
                ->where('appointments.data.0.emotional_checkin.mood', 'distressed')
                ->where('appointments.data.0.emotional_checkin.priority', 'urgent')
                ->has('appointments.data.0.student.review_profile')
                ->where('stats.priority_pending', 1)
        );
    }

    public function test_reports_include_priority_counts_and_daily_weekly_monthly_presets(): void
    {
        $studentUser = $this->user('student');
        $this->student($studentUser);
        $staff = $this->user('staff');

        $this->actingAs($studentUser)->post('/appointments', [
            'channel' => 'virtual',
            'scheduled_date' => '2026-10-06',
            'scheduled_time' => '14:00',
            'emotional_mood' => 'struggling',
            'urgency_preference' => 'this_week',
            'reason' => 'Need support',
        ])->assertRedirect();

        foreach (['today', 'this_week', 'this_month'] as $preset) {
            $this->actingAs($staff)->get('/reports?preset='.$preset)->assertOk()->assertInertia(
                fn (Assert $page) => $page
                    ->component('Staff/Reports')
                    ->where('kpis.priority_appointments', 1)
            );
        }
    }

    public function test_super_admin_and_admin_governance_boundaries_and_audit_logs(): void
    {
        $superAdmin = $this->user('super_admin');
        $admin = $this->user('admin');
        $staff = $this->user('staff');
        $counselor = $this->user('counselor');
        $appt = $this->appointment($counselor);

        // Regular admin cannot create admin or super_admin
        $this->actingAs($admin)->post('/admin/users', [
            'full_name' => 'Unauthorized Admin',
            'email' => 'unauth-admin@example.test',
            'password' => 'StrongPass123!',
            'role' => 'super_admin',
        ])->assertForbidden();

        // Regular admin cannot edit super_admin or escalate staff to super_admin
        $this->actingAs($admin)->patch('/admin/users/'.$superAdmin->id, [
            'role' => 'student',
            'active' => false,
            'college_codes' => [],
            'on_duty' => false,
            'available' => false,
        ])->assertForbidden();

        $this->actingAs($admin)->patch('/admin/users/'.$staff->id, [
            'role' => 'super_admin',
            'active' => true,
            'college_codes' => [],
            'on_duty' => false,
            'available' => false,
        ])->assertForbidden();

        // Regular admin cannot edit super_admin role permissions
        $this->actingAs($admin)->patch('/admin/roles/super_admin', [
            'permissions' => ['users.manage', 'admins.manage', 'roles.manage'],
        ])->assertForbidden();

        // Super admin CAN create an admin account and record governance audit logs
        $this->actingAs($superAdmin)->post('/admin/users', [
            'full_name' => 'Unit Admin',
            'email' => 'unit-admin@example.test',
            'password' => 'StrongPass123!',
            'role' => 'admin',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertNotNull(User::where('email', 'unit-admin@example.test')->where('role', 'admin')->first());
        $this->assertGreaterThanOrEqual(1, AuditLog::where('scope', 'admin_governance')->count());

        // Super admin dashboard includes auditLogs and isSuperAdmin=true
        $this->actingAs($superAdmin)->get('/admin')->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->component('Admin/Users')
                ->where('isSuperAdmin', true)
                ->has('auditLogs', 1)
        );

        // Last active super_admin cannot demote themselves
        $this->actingAs($superAdmin)->patch('/admin/users/'.$superAdmin->id, [
            'role' => 'admin',
            'active' => true,
            'college_codes' => [],
            'on_duty' => false,
            'available' => false,
        ])->assertSessionHasErrors('role');

        // Clinical notes remain strictly forbidden even for super_admin
        $this->actingAs($superAdmin)->get('/counselor/appointments/'.$appt->id.'/notes')->assertForbidden();
    }

    public function test_account_settings_preferences_password_change_and_admin_password_reset(): void
    {
        $studentUser = $this->user('student', ['password' => 'CurrentPass123!']);
        $student = $this->student($studentUser);
        $superAdmin = $this->user('super_admin');

        // Account page includes studentSummary
        $this->actingAs($studentUser)->get('/account')->assertOk()->assertInertia(
            fn (Assert $page) => $page
                ->component('Account')
                ->where('studentSummary.school_id_number', $student->school_id_number)
        );

        // Saving extended notification & date format preferences
        $this->actingAs($studentUser)->patch('/account/preferences', [
            'notification_refresh' => true,
            'appointment_alerts' => false,
            'security_alerts' => true,
            'date_format' => 'YYYY-MM-DD',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $studentUser->refresh();
        $this->assertFalse((bool) ($studentUser->preferences['appointment_alerts'] ?? true));
        $this->assertSame('YYYY-MM-DD', $studentUser->preferences['date_format'] ?? null);

        // Reject reusing the exact same password
        $this->actingAs($studentUser)->put('/password', [
            'current_password' => 'CurrentPass123!',
            'password' => 'CurrentPass123!',
            'password_confirmation' => 'CurrentPass123!',
        ])->assertSessionHasErrors('password');

        // Accept a new compliant password and record password_changed_at
        $this->actingAs($studentUser)->put('/password', [
            'current_password' => 'CurrentPass123!',
            'password' => 'UpdatedPass456!',
            'password_confirmation' => 'UpdatedPass456!',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $studentUser->refresh();
        $this->assertNotNull($studentUser->password_changed_at);

        // Super admin can create counselor with colleges and reset password via update
        $this->actingAs($superAdmin)->post('/admin/users', [
            'full_name' => 'Counselor New',
            'email' => 'new-counselor@example.test',
            'password' => 'TempCounselor123!',
            'role' => 'counselor',
            'designation' => 'COT Designate',
            'college_codes' => ['COT'],
            'on_duty' => true,
            'available' => true,
        ])->assertRedirect()->assertSessionHasNoErrors();

        $created = User::where('email', 'new-counselor@example.test')->firstOrFail();
        $this->assertSame(['COT'], $created->college_codes);

        $this->actingAs($superAdmin)->patch('/admin/users/'.$created->id, [
            'full_name' => 'Counselor Renamed',
            'role' => 'counselor',
            'active' => true,
            'college_codes' => ['COT', 'CAS'],
            'designation' => 'COT & CAS Designate',
            'on_duty' => true,
            'available' => true,
            'password' => 'ResetTempPass789!',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $created->refresh();
        $this->assertSame('Counselor Renamed', $created->full_name);
        $this->assertTrue(Hash::check('ResetTempPass789!', $created->password));
        $this->assertTrue(AuditLog::where('scope', 'admin_governance')->where('action', 'user.password_reset')->exists());
    }
}
