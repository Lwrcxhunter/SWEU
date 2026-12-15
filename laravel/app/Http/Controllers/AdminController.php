<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\AuditLog;
use App\Models\RoleGrant;
use App\Models\User;
use App\Support\Ids;
use App\Support\Views;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use MongoDB\BSON\Regex;

class AdminController extends Controller
{
    private const OPERATIONAL_ROLES = ['student', 'faculty', 'staff', 'counselor'];

    private const PRIVILEGED_ROLES = ['admin', 'super_admin'];

    public function index(Request $request)
    {
        if ($this->wantsOnlyGlobalProps($request, 'Admin/Users', ['users', 'roles', 'assignableRoles', 'colleges', 'grants', 'allowedPermissions', 'filters', 'stats', 'auditLogs', 'isSuperAdmin'])) {
            return Inertia::render('Admin/Users', []);
        }

        $actor = $request->user();
        $isSuperAdmin = $actor->role === 'super_admin';

        $filters = $request->validate([
            'search' => 'nullable|string|max:100',
            'role' => 'nullable|string|in:all,student,faculty,staff,counselor,admin,super_admin',
            'status' => 'nullable|string|in:all,active,disabled',
        ]);

        $search = trim($filters['search'] ?? '');
        $roleFilter = $filters['role'] ?? 'all';
        $statusFilter = $filters['status'] ?? 'all';

        $query = User::query();
        if ($search !== '') {
            $pattern = new Regex(preg_quote($search), 'i');
            $query->where(fn ($q) => $q->where('full_name', 'regex', $pattern)->orWhere('email', 'regex', $pattern));
        }
        if ($roleFilter !== 'all') {
            $query->where('role', $roleFilter);
        }
        if ($statusFilter === 'active') {
            $query->where('active', true);
        } elseif ($statusFilter === 'disabled') {
            $query->where('active', false);
        }

        $allUsers = User::all(['role', 'active', 'college_codes']);
        $roleCounts = [
            'all' => $allUsers->count(),
            'student' => $allUsers->where('role', 'student')->count(),
            'faculty' => $allUsers->where('role', 'faculty')->count(),
            'staff' => $allUsers->where('role', 'staff')->count(),
            'counselor' => $allUsers->where('role', 'counselor')->count(),
            'admin' => $allUsers->where('role', 'admin')->count(),
            'super_admin' => $allUsers->where('role', 'super_admin')->count(),
        ];
        $stats = [
            'total_users' => $allUsers->count(),
            'active_users' => $allUsers->where('active', true)->count(),
            'disabled_users' => $allUsers->where('active', false)->count(),
            'active_counselors' => $allUsers->where('role', 'counselor')->where('active', true)->count(),
            'unmapped_counselors' => $allUsers->where('role', 'counselor')->where('active', true)->filter(fn ($u) => empty($u->college_codes))->count(),
            'staff_count' => $allUsers->where('role', 'staff')->where('active', true)->count(),
            'admin_count' => $allUsers->where('role', 'admin')->where('active', true)->count(),
            'super_admin_count' => $allUsers->where('role', 'super_admin')->where('active', true)->count(),
            'role_counts' => $roleCounts,
        ];

        $auditLogs = [];
        if ($isSuperAdmin && $actor->checkPermissionTo('audit.view')) {
            $auditLogs = AuditLog::where('scope', 'admin_governance')
                ->latest()
                ->limit(40)
                ->get()
                ->map(fn ($log) => [
                    'id' => (string) $log->id,
                    'actor_name' => $log->actor_name ?? 'System',
                    'actor_role' => $log->actor_role ?? 'admin',
                    'action' => $log->action ?? 'update',
                    'summary' => $log->summary ?? '',
                    'created_at' => $log->created_at instanceof \DateTimeInterface
                        ? $log->created_at->diffForHumans()
                        : (string) ($log->created_at ?? ''),
                ])
                ->all();
        }

        $grants = RoleGrant::all()
            ->filter(fn ($r) => $isSuperAdmin || $r->name !== 'super_admin')
            ->values()
            ->map(fn ($r) => ['role' => $r->name, 'permissions' => $r->permissions]);

        return Inertia::render('Admin/Users', [
            'users' => $query->orderBy('full_name')->paginate(20)->withQueryString()->through(fn ($u) => Views::user($u) + ['active' => (bool) $u->active]),
            'roles' => config('guidance.roles'),
            'assignableRoles' => $isSuperAdmin ? config('guidance.roles') : self::OPERATIONAL_ROLES,
            'colleges' => config('guidance.colleges'),
            'grants' => $grants,
            'allowedPermissions' => config('guidance.permissions'),
            'filters' => [
                'search' => $search,
                'role' => $roleFilter,
                'status' => $statusFilter,
            ],
            'stats' => $stats,
            'auditLogs' => $auditLogs,
            'isSuperAdmin' => $isSuperAdmin,
        ]);
    }

    public function store(Request $request)
    {
        $actor = $request->user();
        $isSuperAdmin = $actor->role === 'super_admin';
        $validCodes = array_merge(array_column(config('guidance.colleges'), 'code'), ['COB']);

        $data = $request->validate([
            'full_name' => 'required|string|max:150',
            'email' => ['required', 'email:strict', 'lowercase', 'not_regex:/[\r\n]/', 'max:255', 'unique:users'],
            'password' => ['required', Password::defaults()],
            'role' => ['required', Rule::in(config('guidance.roles'))],
            'designation' => 'nullable|string|max:150',
            'college_codes' => 'sometimes|array',
            'college_codes.*' => ['string', 'distinct', Rule::in($validCodes)],
            'on_duty' => 'sometimes|boolean',
            'available' => 'sometimes|boolean',
        ]);

        if (! $isSuperAdmin && in_array($data['role'], self::PRIVILEGED_ROLES, true)) {
            abort(403, 'Only a Super Administrator can create Admin or Super Admin accounts.');
        }

        $isCounselor = $data['role'] === 'counselor';
        $created = User::create([
            'full_name' => $data['full_name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => $data['role'],
            'active' => true,
            'designation' => $isCounselor ? ($data['designation'] ?? null) : null,
            'college_codes' => $isCounselor ? ($data['college_codes'] ?? []) : [],
            'on_duty' => $isCounselor ? (bool) ($data['on_duty'] ?? true) : false,
            'available' => $isCounselor ? (bool) ($data['available'] ?? true) : false,
        ]);

        $this->recordAudit($actor, 'user.created', "Created {$created->role} account for {$created->full_name} ({$created->email})", (string) $created->id);

        return back()->with('success', 'Account created. Share its credentials through an approved private channel.');
    }

    public function update(Request $request, string $user)
    {
        $validCodes = array_merge(array_column(config('guidance.colleges'), 'code'), ['COB']);
        $data = $request->validate([
            'full_name' => 'sometimes|required|string|max:150',
            'role' => ['required', Rule::in(config('guidance.roles'))],
            'active' => 'required|boolean',
            'college_codes' => 'present|array',
            'college_codes.*' => ['string', 'distinct', Rule::in($validCodes)],
            'designation' => 'nullable|string|max:150',
            'on_duty' => 'required|boolean',
            'available' => 'required|boolean',
            'password' => ['nullable', Password::defaults()],
        ]);

        $passwordReset = false;

        DB::transaction(function () use ($request, $user, $data, &$passwordReset) {
            RoleGrant::where('name', 'admin')->increment('revision');
            $actor = User::findOrFail($request->user()->id);
            abort_unless($actor->active && in_array($actor->role, self::PRIVILEGED_ROLES, true), 403);
            $isSuperAdmin = $actor->role === 'super_admin';
            $record = User::findOrFail(Ids::object($user));

            if (Ids::same($record->id, $actor->id) && ($data['role'] !== $actor->role || ! $data['active'])) {
                throw ValidationException::withMessages(['role' => 'You cannot disable or demote your own administrator account.']);
            }

            // Regular admins cannot touch super_admin/other admin accounts or escalate to privileged roles.
            if (! $isSuperAdmin) {
                if (in_array($record->role, self::PRIVILEGED_ROLES, true) && ! Ids::same($record->id, $actor->id)) {
                    abort(403, 'Only a Super Administrator can modify Admin or Super Admin accounts.');
                }
                if (in_array($data['role'], self::PRIVILEGED_ROLES, true) && ! Ids::same($record->id, $actor->id)) {
                    abort(403, 'Only a Super Administrator can assign Admin or Super Admin roles.');
                }
            }

            if ($record->role === 'super_admin' && ($data['role'] !== 'super_admin' || ! $data['active']) && User::where('role', 'super_admin')->where('active', true)->count() <= 1) {
                throw ValidationException::withMessages(['role' => 'At least one active Super Administrator is required.']);
            }

            if ($record->role === 'admin' && ($data['role'] !== 'admin' || ! $data['active'])
                && User::whereIn('role', self::PRIVILEGED_ROLES)->where('active', true)->count() <= 1) {
                throw ValidationException::withMessages(['role' => 'At least one active administrator is required.']);
            }

            if ($record->role === 'counselor' && ($data['role'] !== 'counselor' || ! $data['active'])
                && Appointment::where('counselor_id', Ids::object($record->id))->whereIn('status', ['assigned', 'accepted', 'confirmed', 'assigned_pending_counselor'])->exists()) {
                throw ValidationException::withMessages(['role' => 'Resolve this counselor’s active appointments before disabling or changing their role.']);
            }

            $newPassword = $data['password'] ?? null;
            unset($data['password']);

            if ($data['role'] !== 'counselor') {
                $data = [...$data, 'college_codes' => [], 'designation' => null, 'on_duty' => false, 'available' => false];
            }

            if (! empty($newPassword)) {
                $data['password'] = $newPassword;
                $data['password_changed_at'] = now();
                $passwordReset = true;
            }

            $oldRole = $record->role;
            $record->update($data);

            $statusWord = $data['active'] ? 'active' : 'disabled';
            $actionName = $passwordReset ? 'user.password_reset' : 'user.updated';
            $resetSuffix = $passwordReset ? ' · temporary password reset' : '';
            $this->recordAudit(
                $actor,
                $actionName,
                "Updated {$record->full_name} ({$oldRole} → {$data['role']}, status: {$statusWord}{$resetSuffix})",
                (string) $record->id,
            );
        });

        return back()->with(
            'success',
            $passwordReset
                ? 'Account updated and temporary password reset. Share the new credentials privately.'
                : 'Account and college mappings updated.',
        );
    }

    public function permissions(Request $request, string $role)
    {
        abort_unless(in_array($role, config('guidance.roles'), true), 404);
        $actor = $request->user();
        if ($role === 'super_admin' && $actor->role !== 'super_admin') {
            abort(403, 'Only a Super Administrator can manage Super Admin permissions.');
        }

        $allowed = config('guidance.permissions.'.$role);
        $data = $request->validate([
            'permissions' => 'present|array',
            'permissions.*' => ['string', 'distinct', Rule::in($allowed)],
        ]);

        if ($role === 'admin' && array_diff(['users.manage', 'roles.manage'], $data['permissions'])) {
            throw ValidationException::withMessages(['permissions' => 'Administrator recovery permissions must remain enabled.']);
        }
        if ($role === 'super_admin' && array_diff(['users.manage', 'admins.manage', 'roles.manage'], $data['permissions'])) {
            throw ValidationException::withMessages(['permissions' => 'Super Administrator governance permissions must remain enabled.']);
        }

        RoleGrant::where('name', $role)->update(['permissions' => $data['permissions']]);
        $request->attributes->remove('guidance.role_grants');

        $this->recordAudit(
            $actor,
            'role.permissions_updated',
            "Updated permissions for role '{$role}' (".count($data['permissions']).' enabled)',
            $role,
        );

        return back()->with('success', 'Role permissions updated.');
    }

    public function availability(Request $request)
    {
        $data = $request->validate(['on_duty' => 'required|boolean', 'available' => 'required|boolean']);
        $request->user()->update($data);

        return back()->with('success', 'Availability updated.');
    }

    private function recordAudit(User $actor, string $action, string $summary, ?string $targetId = null): void
    {
        AuditLog::create([
            'scope' => 'admin_governance',
            'actor_id' => Ids::object($actor->id),
            'actor_name' => $actor->full_name,
            'actor_role' => $actor->role,
            'action' => $action,
            'target_id' => $targetId,
            'summary' => $summary,
        ]);
    }
}
