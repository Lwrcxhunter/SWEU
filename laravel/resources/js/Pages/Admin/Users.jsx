import { useMemo, useState } from "react";
import { router, useForm, usePage } from "@inertiajs/react";
import Office, {
    Card,
    Field,
    Check,
    Button,
    Errors,
    Pagination,
} from "@/Components/Office";
import PasswordStrengthMeter, {
    generateSecurePassword,
} from "@/Components/PasswordStrengthMeter";
import {
    AlertTriangle,
    BookOpen,
    Check as CheckIcon,
    CheckCircle2,
    ClipboardList,
    Copy,
    Crown,
    Eye,
    EyeOff,
    GraduationCap,
    HeartHandshake,
    History,
    KeyRound,
    Lock,
    PencilLine,
    Search,
    ShieldCheck,
    Sparkles,
    User,
    UserPlus,
    Users as UsersIcon,
    X,
} from "lucide-react";

const ROLE_LABELS = {
    super_admin: "Super Admin",
    admin: "Admin",
    staff: "SWEU Staff",
    counselor: "Counselor",
    faculty: "Faculty",
    student: "Student",
};

const ROLE_META = {
    student: {
        label: "Student",
        scope: "Booking & Intake",
        icon: GraduationCap,
    },
    faculty: {
        label: "Faculty",
        scope: "Testing Referrals",
        icon: BookOpen,
    },
    staff: {
        label: "SWEU Staff",
        scope: "Queue & Reports",
        icon: ClipboardList,
    },
    counselor: {
        label: "Counselor",
        scope: "Cases & Schedule",
        icon: HeartHandshake,
    },
    admin: {
        label: "Administrator",
        scope: "Operational Admin",
        icon: ShieldCheck,
    },
    super_admin: {
        label: "Super Admin",
        scope: "System Governance",
        icon: Crown,
    },
};

const ROLE_BADGE_STYLES = {
    super_admin: "bg-[#E9E6FA] text-[#3B2E8A] border-[#CFC7F5]",
    admin: "bg-[#EAF2F8] text-[#1C4A6E] border-[#CFE0EE]",
    counselor: "bg-[#EBF4EE] text-[#2E6245] border-[#CBE4D5]",
    staff: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
    faculty: "bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]",
    student: "bg-[#F1F5F9] text-[#354E63] border-[#DCE6EE]",
    disabled: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
};

const PERMISSION_LABELS = {
    "intake.manage": "Student Intake & Profiling",
    "appointments.book": "Book Counseling Sessions",
    "testing.request": "Submit Testing Requests",
    "queue.manage": "Front-Desk Queue & Assignments",
    "testing.manage": "Process Testing Requests",
    "reports.view": "View & Export Office Reports",
    "appointments.manage": "Manage Assigned Appointments & Schedule",
    "notes.manage": "Private Clinical Notes & Case Folders",
    "users.manage": "Manage Operational User Accounts",
    "admins.manage": "Create & Manage Admin / Super Admin Accounts",
    "roles.manage": "Configure Role Permission Matrix",
    "audit.view": "Inspect System Governance Audit Logs",
};

function PasswordGeneratorField({
    value,
    onChange,
    label,
    required = false,
    placeholder,
    helperText,
    error,
}) {
    const [visible, setVisible] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleGenerate = () => {
        const next = generateSecurePassword(14);
        onChange(next);
        setVisible(true);
        setCopied(false);
    };

    const handleCopy = async () => {
        if (!value || !navigator.clipboard) return;
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Ignore clipboard failure
        }
    };

    return (
        <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#172B3A]">
                    {label} {required && <span className="text-[#DC2626]">*</span>}
                </label>
                <button
                    type="button"
                    onClick={handleGenerate}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#EAF2F8] px-2.5 py-1 text-[11px] font-semibold text-[#1C4A6E] transition hover:bg-[#DCEAF5]"
                >
                    <Sparkles className="h-3.5 w-3.5 text-[#245D89]" />
                    <span>Generate Secure Password</span>
                </button>
            </div>
            <div className="relative flex items-center">
                <input
                    type={visible ? "text" : "password"}
                    required={required}
                    value={value}
                    onChange={(e) => {
                        onChange(e.target.value);
                        setCopied(false);
                    }}
                    placeholder={placeholder}
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 pr-24 font-mono text-xs text-[#172B3A] outline-none transition focus:border-[#245D89] focus:ring-2 focus:ring-[#245D89]/15 ${
                        error ? "border-[#DC2626]" : "border-[#DCE6EE]"
                    }`}
                />
                <div className="absolute right-1.5 flex items-center gap-1">
                    {value && (
                        <button
                            type="button"
                            onClick={handleCopy}
                            title="Copy password"
                            className="rounded-lg px-2 py-1 text-[11px] font-semibold text-[#5C7283] transition hover:bg-[#F1F5F9] hover:text-[#172B3A]"
                        >
                            {copied ? (
                                <span className="inline-flex items-center gap-0.5 text-[#2E6245]">
                                    <CheckIcon className="h-3.5 w-3.5" />
                                    Copied
                                </span>
                            ) : (
                                <Copy className="h-3.5 w-3.5" />
                            )}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setVisible((prev) => !prev)}
                        title={visible ? "Hide password" : "Show password"}
                        className="rounded-lg p-1.5 text-[#5C7283] transition hover:bg-[#F1F5F9] hover:text-[#172B3A]"
                    >
                        {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                </div>
            </div>
            {helperText && <p className="text-[11px] text-[#5C7283]">{helperText}</p>}
            {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}
            {value && <PasswordStrengthMeter password={value} />}
        </div>
    );
}

function EditUserModal({ user, assignableRoles, colleges, isSuperAdmin, onClose }) {
    const form = useForm({
        full_name: user.full_name || "",
        role: user.role,
        active: Boolean(user.active),
        college_codes: user.college_codes || [],
        designation: user.designation || "",
        on_duty: Boolean(user.on_duty),
        available: Boolean(user.available),
        password: "",
    });

    const isPrivilegedTarget = ["admin", "super_admin"].includes(user.role);
    const lockedForAdmin = !isSuperAdmin && isPrivilegedTarget;

    const handleSubmit = (e) => {
        e.preventDefault();
        form.patch(route("admin.update", user.id, false), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B3A]/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-user-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-[#E4EDF4] pb-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2F8] text-sm font-bold text-[#245D89]">
                            {(user.full_name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <h2
                                id="edit-user-title"
                                className="truncate text-base font-bold text-[#172B3A]"
                            >
                                Manage Account
                            </h2>
                            <p className="mt-0.5 truncate text-xs text-[#5C7283]">
                                {user.full_name} &middot; {user.email}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-[#5C7283] hover:bg-[#F1F5F9] hover:text-[#172B3A]"
                        aria-label="Close modal"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {lockedForAdmin ? (
                    <div className="my-6 flex items-start gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
                        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                        <p>
                            Only a <strong>Super Administrator</strong> can modify Admin or Super
                            Admin accounts.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field
                                form={form}
                                name="full_name"
                                label="Full Name"
                                required
                                maxLength={150}
                            />
                            <Field
                                form={form}
                                name="role"
                                label="Assigned Role"
                                type="select"
                            >
                                {assignableRoles.map((r) => (
                                    <option key={r} value={r}>
                                        {ROLE_LABELS[r] || r}
                                    </option>
                                ))}
                            </Field>
                        </div>

                        {/* Visual Account Status Picker */}
                        <div>
                            <label className="mb-1.5 block text-xs font-semibold text-[#172B3A]">
                                Account Status
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    {
                                        active: true,
                                        label: "Active",
                                        hint: "Permitted to sign in",
                                        dot: "bg-[#3B7A57]",
                                    },
                                    {
                                        active: false,
                                        label: "Disabled",
                                        hint: "Sign-in blocked immediately",
                                        dot: "bg-[#DC2626]",
                                    },
                                ].map((opt) => {
                                    const selected = form.data.active === opt.active;
                                    return (
                                        <button
                                            key={String(opt.active)}
                                            type="button"
                                            onClick={() => form.setData("active", opt.active)}
                                            className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                                                selected
                                                    ? "border-[#245D89] bg-[#EAF2F8]/60 ring-2 ring-[#245D89]/15"
                                                    : "border-[#DCE6EE] bg-white hover:bg-[#F8FAFC]"
                                            }`}
                                        >
                                            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${opt.dot}`} />
                                            <div>
                                                <p className="text-xs font-bold text-[#172B3A]">
                                                    {opt.label}
                                                </p>
                                                <p className="text-[11px] text-[#5C7283]">{opt.hint}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {form.data.role === "counselor" && (
                            <div className="space-y-4 rounded-xl border border-[#CFE0EE] bg-[#F6F9FC] p-4">
                                <Field
                                    form={form}
                                    name="designation"
                                    label="Counselor Designation Title"
                                    placeholder="e.g., CAS Guidance Designate"
                                />
                                <fieldset>
                                    <legend className="mb-2.5 text-xs font-bold text-[#172B3A]">
                                        Designated Colleges
                                    </legend>
                                    <div className="grid gap-2.5 sm:grid-cols-2">
                                        {colleges.map((c) => (
                                            <label
                                                key={c.code}
                                                className="flex cursor-pointer items-start gap-2 rounded-xl border border-[#DCE6EE] bg-white px-3 py-2 text-xs text-[#354E63] hover:border-[#245D89]/50"
                                            >
                                                <input
                                                    type="checkbox"
                                                    className="mt-0.5 accent-[#245D89]"
                                                    checked={form.data.college_codes.includes(c.code)}
                                                    onChange={(e) =>
                                                        form.setData(
                                                            "college_codes",
                                                            e.target.checked
                                                                ? [...form.data.college_codes, c.code]
                                                                : form.data.college_codes.filter(
                                                                      (x) => x !== c.code,
                                                                  ),
                                                        )
                                                    }
                                                />
                                                <span>
                                                    <strong className="text-[#1C4A6E]">{c.code}</strong> —{" "}
                                                    {c.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                                <div className="flex flex-wrap gap-6 border-t border-[#DCE6EE] pt-3">
                                    <Check form={form} name="on_duty" label="On duty" />
                                    <Check
                                        form={form}
                                        name="available"
                                        label="Available for new assignments"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Optional Temporary Password Reset */}
                        <div className="border-t border-[#E4EDF4] pt-4">
                            <PasswordGeneratorField
                                label="Reset Temporary Password (Optional)"
                                value={form.data.password}
                                onChange={(val) => form.setData("password", val)}
                                placeholder="Leave blank to keep current password"
                                helperText="Only fill this in to issue a new temporary password for this user."
                                error={form.errors.password}
                            />
                        </div>

                        <Errors errors={form.errors} />

                        <div className="flex justify-end gap-2.5 border-t border-[#E4EDF4] pt-4">
                            <Button secondary type="button" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button loading={form.processing} type="submit">
                                Save Changes
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

function CreateUserModal({ assignableRoles, colleges, onClose }) {
    const defaultRole = assignableRoles.includes("staff")
        ? "staff"
        : assignableRoles[0] || "student";

    const [studentIdHelper, setStudentIdHelper] = useState("");
    const form = useForm({
        full_name: "",
        email: "",
        password: "",
        role: defaultRole,
        designation: "",
        college_codes: [],
        on_duty: true,
        available: true,
    });

    const handleRoleSelect = (nextRole) => {
        form.setData("role", nextRole);
        if (nextRole !== "student") {
            setStudentIdHelper("");
        }
    };

    const handleStudentIdHelper = (raw) => {
        const digits = raw.replace(/\D/g, "").slice(0, 10);
        setStudentIdHelper(digits);
        if (digits) {
            form.setData("email", `${digits}@student.buksu.edu.ph`);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post(route("admin.store", {}, false), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B3A]/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-user-title"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4 border-b border-[#E4EDF4] pb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#245D89] text-white shadow-xs">
                            <UserPlus className="h-5 w-5" />
                        </div>
                        <div>
                            <h2
                                id="create-user-title"
                                className="text-base font-bold text-[#172B3A]"
                            >
                                Create Authorized Account
                            </h2>
                            <p className="mt-0.5 text-xs text-[#5C7283]">
                                Select an access tier and provision BukSU SWEU portal credentials.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-[#5C7283] hover:bg-[#F1F5F9] hover:text-[#172B3A]"
                        aria-label="Close modal"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                    {/* Visual Role Tier Cards */}
                    <div>
                        <label className="mb-2 block text-xs font-semibold text-[#172B3A]">
                            System Role &amp; Access Tier <span className="text-[#DC2626]">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                            {assignableRoles.map((r) => {
                                const meta = ROLE_META[r] || {
                                    label: ROLE_LABELS[r] || r,
                                    scope: "Portal Access",
                                    icon: User,
                                };
                                const Icon = meta.icon;
                                const selected = form.data.role === r;
                                return (
                                    <button
                                        key={r}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => handleRoleSelect(r)}
                                        className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center transition ${
                                            selected
                                                ? "border-[#245D89] bg-[#EAF2F8]/80 text-[#1C4A6E] ring-2 ring-[#245D89]/20"
                                                : "border-[#DCE6EE] bg-white text-[#354E63] hover:border-[#245D89]/40 hover:bg-[#F8FAFC]"
                                        }`}
                                    >
                                        <Icon
                                            className={`mb-1.5 h-5 w-5 ${
                                                selected ? "text-[#245D89]" : "text-[#5C7283]"
                                            }`}
                                        />
                                        <span className="text-xs font-bold">{meta.label}</span>
                                        <span className="mt-0.5 text-[10px] text-[#5C7283]">
                                            {meta.scope}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Student ID Quick Auto-Fill */}
                    {form.data.role === "student" && (
                        <div className="space-y-2.5 rounded-xl border border-[#CFE0EE] bg-[#F4F8FC] p-3.5">
                            <div className="flex items-center justify-between">
                                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172B3A]">
                                    <GraduationCap className="h-4 w-4 text-[#245D89]" />
                                    Student ID Quick Fill (Optional)
                                </label>
                                <span
                                    className={`font-mono text-[11px] font-semibold ${
                                        studentIdHelper.length === 10
                                            ? "text-[#2E6245]"
                                            : "text-[#5C7283]"
                                    }`}
                                >
                                    {studentIdHelper.length}/10 digits
                                </span>
                            </div>
                            <input
                                type="text"
                                maxLength={10}
                                value={studentIdHelper}
                                onChange={(e) => handleStudentIdHelper(e.target.value)}
                                placeholder="e.g., 2401105814 — auto-fills @student.buksu.edu.ph"
                                className="w-full rounded-lg border border-[#CFE0EE] bg-white px-3 py-2 font-mono text-xs font-semibold text-[#172B3A] outline-none focus:border-[#245D89] focus:ring-2 focus:ring-[#245D89]/15"
                            />
                        </div>
                    )}

                    {/* Basic Identity Fields */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            form={form}
                            name="full_name"
                            label="Full Name *"
                            placeholder="e.g., Maria Santos"
                            required
                        />
                        <Field
                            form={form}
                            name="email"
                            label="Institutional Email *"
                            type="email"
                            placeholder={
                                form.data.role === "student"
                                    ? "2401105814@student.buksu.edu.ph"
                                    : "name@buksu.edu.ph"
                            }
                            required
                        />
                    </div>

                    {/* Counselor Designation & College Mapping */}
                    {form.data.role === "counselor" && (
                        <div className="space-y-4 rounded-xl border border-[#CFE0EE] bg-[#F6F9FC] p-4">
                            <Field
                                form={form}
                                name="designation"
                                label="Designation Title"
                                placeholder="e.g., COT Guidance Designate"
                            />
                            <fieldset>
                                <legend className="mb-2 text-xs font-bold text-[#172B3A]">
                                    Designated Colleges
                                </legend>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {colleges.map((c) => (
                                        <label
                                            key={c.code}
                                            className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#DCE6EE] bg-white px-3 py-2 text-xs text-[#354E63] hover:border-[#245D89]/50"
                                        >
                                            <input
                                                type="checkbox"
                                                className="mt-0.5 accent-[#245D89]"
                                                checked={form.data.college_codes.includes(c.code)}
                                                onChange={(e) =>
                                                    form.setData(
                                                        "college_codes",
                                                        e.target.checked
                                                            ? [...form.data.college_codes, c.code]
                                                            : form.data.college_codes.filter(
                                                                  (x) => x !== c.code,
                                                              ),
                                                    )
                                                }
                                            />
                                            <span>
                                                <strong className="text-[#1C4A6E]">{c.code}</strong> —{" "}
                                                {c.name}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                            <div className="flex flex-wrap gap-6 border-t border-[#DCE6EE] pt-2.5">
                                <Check form={form} name="on_duty" label="Start on duty" />
                                <Check
                                    form={form}
                                    name="available"
                                    label="Available for assignments"
                                />
                            </div>
                        </div>
                    )}

                    {/* Privileged Scope Notice */}
                    {(form.data.role === "admin" || form.data.role === "super_admin") && (
                        <div className="flex items-start gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5">
                            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                            <div>
                                <p className="text-xs font-bold text-[#92400E]">
                                    {form.data.role === "super_admin"
                                        ? "System Governance Scope"
                                        : "Operational Administration Scope"}
                                </p>
                                <p className="mt-0.5 text-[11px] leading-relaxed text-[#92400E]/90">
                                    {form.data.role === "super_admin"
                                        ? "Can manage Admin & Super Admin accounts, role permission matrices, and view governance audit logs."
                                        : "Can manage student, faculty, staff, and counselor accounts, college mappings, and office reports."}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Temporary Password + Generator */}
                    <div className="border-t border-[#E4EDF4] pt-4">
                        <PasswordGeneratorField
                            label="Temporary Password"
                            required
                            value={form.data.password}
                            onChange={(val) => form.setData("password", val)}
                            placeholder="At least 12 characters with mixed case & numbers"
                            helperText="Share this temporary password through an approved private channel."
                            error={form.errors.password}
                        />
                    </div>

                    {/* Initial Standing Indicator */}
                    <div className="flex items-center justify-between rounded-xl border border-[#CBE4D5] bg-[#EBF4EE]/70 px-3.5 py-2.5 text-xs text-[#2E6245]">
                        <span className="inline-flex items-center gap-2 font-medium">
                            <span className="h-2 w-2 rounded-full bg-[#3B7A57]" />
                            Initial status: <strong>Active</strong>
                        </span>
                        <span className="text-[11px]">Ready for immediate sign-in</span>
                    </div>

                    <Errors errors={form.errors} />

                    <div className="flex justify-end gap-2.5 border-t border-[#E4EDF4] pt-4">
                        <Button secondary type="button" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button loading={form.processing} type="submit">
                            Create Account
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function GrantsCard({ record, allowed }) {
    const form = useForm({ permissions: record.permissions || [] });

    return (
        <form
            className="space-y-3 rounded-xl border border-[#DCE6EE] bg-[#F8FAFC] p-4"
            onSubmit={(e) => {
                e.preventDefault();
                form.patch(route("admin.permissions", record.role, false), {
                    preserveScroll: true,
                });
            }}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                            ROLE_BADGE_STYLES[record.role] ||
                            "border-[#DCE6EE] bg-[#F1F5F9] text-[#354E63]"
                        }`}
                    >
                        {ROLE_LABELS[record.role] || record.role}
                    </span>
                    <span className="text-xs text-[#5C7283]">
                        {form.data.permissions.length} of {allowed.length} enabled
                    </span>
                </div>
                <Button
                    secondary
                    loading={form.processing}
                    type="submit"
                    className="!px-3 !py-1.5 !text-xs"
                >
                    Save {ROLE_LABELS[record.role] || record.role}
                </Button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
                {allowed.map((p) => (
                    <label
                        key={p}
                        className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#DCE6EE] bg-white px-3 py-2.5 text-xs transition hover:border-[#245D89]/40"
                    >
                        <input
                            type="checkbox"
                            className="mt-0.5 accent-[#245D89]"
                            checked={form.data.permissions.includes(p)}
                            onChange={(e) =>
                                form.setData(
                                    "permissions",
                                    e.target.checked
                                        ? [...form.data.permissions, p]
                                        : form.data.permissions.filter((x) => x !== p),
                                )
                            }
                        />
                        <div>
                            <span className="block font-semibold text-[#172B3A]">
                                {PERMISSION_LABELS[p] || p}
                            </span>
                            <span className="block font-mono text-[10px] text-[#5C7283]">{p}</span>
                        </div>
                    </label>
                ))}
            </div>
            <Errors errors={form.errors} />
        </form>
    );
}

export default function Users({
    users,
    roles = [],
    assignableRoles = [],
    colleges = [],
    grants = [],
    allowedPermissions = {},
    filters = {},
    stats = {},
    auditLogs = [],
    isSuperAdmin = false,
}) {
    const { auth } = usePage().props;
    const [activeTab, setActiveTab] = useState("users");
    const [search, setSearch] = useState(filters.search || "");
    const [roleFilter, setRoleFilter] = useState(filters.role || "all");
    const [statusFilter, setStatusFilter] = useState(filters.status || "all");
    const [auditActionFilter, setAuditActionFilter] = useState("all");
    const [creating, setCreating] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const applyFilters = (overrides = {}) => {
        router.get(
            route("admin.index", {}, false),
            {
                search,
                role: roleFilter,
                status: statusFilter,
                ...overrides,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const userRows = users?.data || [];
    const roleCounts = stats.role_counts || {};

    const filteredAuditLogs = useMemo(() => {
        if (auditActionFilter === "all") return auditLogs;
        return auditLogs.filter((log) => log.action === auditActionFilter);
    }, [auditLogs, auditActionFilter]);

    return (
        <Office
            title={isSuperAdmin ? "Super Admin Console" : "Admin & Governance"}
            eyebrow={null}
            action={
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#245D89] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1C4A6E]"
                >
                    <UserPlus className="h-4 w-4" />
                    <span>Create account</span>
                </button>
            }
        >
            <div className="space-y-6">
                {/* Summary KPI Strip */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                        <p className="text-[11px] font-semibold text-[#5C7283]">Total Accounts</p>
                        <div className="mt-1 flex items-baseline gap-2">
                            <p className="text-2xl font-bold text-[#172B3A]">
                                {stats.total_users ?? users?.total ?? 0}
                            </p>
                            {(stats.disabled_users ?? 0) > 0 && (
                                <span className="text-[11px] font-medium text-[#5C7283]">
                                    ({stats.disabled_users} disabled)
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                        <p className="text-[11px] font-semibold text-[#5C7283]">Active Counselors</p>
                        <div className="mt-1 flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-[#172B3A]">
                                {stats.active_counselors ?? 0}
                            </span>
                            {(stats.unmapped_counselors ?? 0) > 0 && (
                                <span className="text-[11px] font-semibold text-[#B45309]">
                                    ({stats.unmapped_counselors} unmapped)
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                        <p className="text-[11px] font-semibold text-[#5C7283]">SWEU Staff</p>
                        <p className="mt-1 text-2xl font-bold text-[#172B3A]">
                            {stats.staff_count ?? 0}
                        </p>
                    </div>
                    <div className="rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                        <p className="text-[11px] font-semibold text-[#5C7283]">
                            Admins / Super Admins
                        </p>
                        <p className="mt-1 text-2xl font-bold text-[#172B3A]">
                            {stats.admin_count ?? 0}{" "}
                            <span className="text-sm font-semibold text-[#245D89]">
                                / {stats.super_admin_count ?? 0} Super
                            </span>
                        </p>
                    </div>
                </div>

                {/* Console Navigation Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#DCE6EE] bg-white p-1.5 shadow-[0_4px_16px_rgba(23,43,58,0.03)]">
                    {[
                        {
                            key: "users",
                            label: "Users & College Designations",
                            icon: UsersIcon,
                            show: true,
                        },
                        {
                            key: "permissions",
                            label: "Role Permissions Matrix",
                            icon: KeyRound,
                            show: auth.permissions?.includes("roles.manage"),
                        },
                        {
                            key: "audit",
                            label: "Governance Audit Log",
                            icon: History,
                            show: isSuperAdmin,
                        },
                    ]
                        .filter((t) => t.show)
                        .map((tab) => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                                        active
                                            ? "bg-[#245D89] text-white shadow-xs"
                                            : "text-[#5C7283] hover:bg-[#EAF2F8]/70 hover:text-[#172B3A]"
                                    }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                </div>

                {/* TAB 1: USERS & COLLEGE DESIGNATIONS */}
                {activeTab === "users" && (
                    <Card>
                        {/* Quick Role Filter Pills */}
                        <div className="flex flex-wrap items-center gap-1.5 pb-4">
                            {["all", ...roles].map((r) => {
                                const active = roleFilter === r;
                                const count = roleCounts[r];
                                return (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => {
                                            setRoleFilter(r);
                                            applyFilters({ role: r });
                                        }}
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                                            active
                                                ? "border-[#245D89] bg-[#245D89] text-white"
                                                : "border-[#DCE6EE] bg-[#F8FAFC] text-[#354E63] hover:border-[#245D89]/40 hover:bg-white"
                                        }`}
                                    >
                                        <span>{r === "all" ? "All Roles" : ROLE_LABELS[r] || r}</span>
                                        {typeof count === "number" && (
                                            <span
                                                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                                                    active
                                                        ? "bg-white/20 text-white"
                                                        : "bg-[#E4EDF4] text-[#354E63]"
                                                }`}
                                            >
                                                {count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <form
                            className="flex flex-wrap items-end gap-3 border-b border-[#E4EDF4] pb-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                                applyFilters();
                            }}
                        >
                            <div className="min-w-52 flex-1">
                                <label className="mb-1 block text-[11px] font-semibold text-[#5C7283]">
                                    Search Name or Email
                                </label>
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#245D89]" />
                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search by full name or BukSU email..."
                                        className="w-full rounded-xl border border-[#DCE6EE] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#172B3A] outline-none transition focus:border-[#245D89] focus:bg-white focus:ring-2 focus:ring-[#245D89]/15"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#5C7283]">
                                    Status
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => {
                                        setStatusFilter(e.target.value);
                                        applyFilters({ status: e.target.value });
                                    }}
                                    className="rounded-xl border border-[#DCE6EE] bg-white px-3 py-2 text-xs font-medium text-[#172B3A] outline-none focus:border-[#245D89]"
                                >
                                    <option value="all">All Status</option>
                                    <option value="active">Active</option>
                                    <option value="disabled">Disabled</option>
                                </select>
                            </div>

                            <Button type="submit" className="!py-2 !text-xs">
                                Search
                            </Button>
                        </form>

                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-[#E4EDF4] text-[11px] font-semibold text-[#5C7283]">
                                        <th className="py-3 pr-4">User</th>
                                        <th className="px-4 py-3">Role</th>
                                        <th className="px-4 py-3">Designations / Colleges</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="py-3 pl-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EEF3F7] text-xs">
                                    {userRows.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="py-10 text-center text-[#5C7283]"
                                            >
                                                No user accounts matched your filters.
                                            </td>
                                        </tr>
                                    ) : (
                                        userRows.map((u) => {
                                            const isPrivileged = ["admin", "super_admin"].includes(
                                                u.role,
                                            );
                                            const locked =
                                                !isSuperAdmin &&
                                                isPrivileged &&
                                                u.id !== auth.user.id;
                                            return (
                                                <tr
                                                    key={u.id}
                                                    className="transition hover:bg-[#F6F9FC]"
                                                >
                                                    <td className="py-3.5 pr-4">
                                                        <div className="flex items-center gap-3">
                                                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EAF2F8] text-xs font-bold text-[#245D89]">
                                                                {(u.full_name || "U")
                                                                    .charAt(0)
                                                                    .toUpperCase()}
                                                            </span>
                                                            <div className="min-w-0">
                                                                <p className="font-bold text-[#172B3A]">
                                                                    {u.full_name}
                                                                </p>
                                                                <p className="text-[11px] text-[#5C7283]">
                                                                    {u.email}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <span
                                                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                                                ROLE_BADGE_STYLES[u.role] ||
                                                                "border-[#DCE6EE] bg-[#F1F5F9] text-[#354E63]"
                                                            }`}
                                                        >
                                                            {ROLE_LABELS[u.role] || u.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        {u.role === "counselor" ? (
                                                            <div className="space-y-1">
                                                                {u.designation && (
                                                                    <p className="text-[11px] font-medium text-[#354E63]">
                                                                        {u.designation}
                                                                    </p>
                                                                )}
                                                                <div className="flex flex-wrap items-center gap-1">
                                                                    {u.college_codes?.length > 0 ? (
                                                                        u.college_codes.map(
                                                                            (code) => (
                                                                                <span
                                                                                    key={code}
                                                                                    className="rounded-md border border-[#CFE0EE] bg-[#EAF2F8] px-1.5 py-0.5 text-[10px] font-bold text-[#1C4A6E]"
                                                                                >
                                                                                    {code}
                                                                                </span>
                                                                            ),
                                                                        )
                                                                    ) : (
                                                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309]">
                                                                            <AlertTriangle className="h-3 w-3" />
                                                                            Unmapped
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <span className="text-[#94A3B8]">—</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        {u.active ? (
                                                            <span className="inline-flex items-center gap-1 font-semibold text-[#2E6245]">
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                                Active
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center rounded-full border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#B91C1C]">
                                                                Disabled
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 pl-4 text-right">
                                                        {locked ? (
                                                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5C7283]">
                                                                <Lock className="h-3 w-3" />
                                                                Super Admin only
                                                            </span>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingUser(u)}
                                                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE0EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C4A6E] transition hover:border-[#245D89] hover:bg-[#EAF2F8]"
                                                            >
                                                                <PencilLine className="h-3.5 w-3.5" />
                                                                <span>Manage</span>
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <Pagination data={users} />
                    </Card>
                )}

                {/* TAB 2: ROLE PERMISSIONS MATRIX */}
                {activeTab === "permissions" && (
                    <Card
                        title="Role Permissions Matrix"
                        description="Narrow what each role can perform. Permissions can never expand clinical note access beyond the assigned counselor."
                    >
                        <div className="space-y-4">
                            {grants.map((g) => (
                                <GrantsCard
                                    key={g.role}
                                    record={g}
                                    allowed={allowedPermissions[g.role] || []}
                                />
                            ))}
                        </div>
                    </Card>
                )}

                {/* TAB 3: SUPER ADMIN GOVERNANCE AUDIT LOG */}
                {activeTab === "audit" && isSuperAdmin && (
                    <Card
                        title="System Governance Audit Log"
                        description="Recent account creation, role updates, temporary password resets, and permission changes."
                    >
                        <div className="mb-4 flex flex-wrap gap-1.5">
                            {[
                                { key: "all", label: "All Events" },
                                { key: "user.created", label: "Account Created" },
                                { key: "user.updated", label: "Account Updated" },
                                { key: "user.password_reset", label: "Password Reset" },
                                { key: "role.permissions_updated", label: "Permissions" },
                            ].map((chip) => (
                                <button
                                    key={chip.key}
                                    type="button"
                                    onClick={() => setAuditActionFilter(chip.key)}
                                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                                        auditActionFilter === chip.key
                                            ? "border-[#245D89] bg-[#245D89] text-white"
                                            : "border-[#DCE6EE] bg-[#F8FAFC] text-[#354E63] hover:bg-white"
                                    }`}
                                >
                                    {chip.label}
                                </button>
                            ))}
                        </div>

                        {filteredAuditLogs.length === 0 ? (
                            <p className="py-6 text-center text-xs text-[#5C7283]">
                                No governance actions matched this filter.
                            </p>
                        ) : (
                            <div className="divide-y divide-[#EEF3F7]">
                                {filteredAuditLogs.map((log) => (
                                    <div
                                        key={log.id}
                                        className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                                    >
                                        <div>
                                            <p className="font-semibold text-[#172B3A]">
                                                {log.summary}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-[#5C7283]">
                                                By <strong>{log.actor_name}</strong> (
                                                {ROLE_LABELS[log.actor_role] || log.actor_role})
                                                &middot;{" "}
                                                <span className="font-mono text-[#5C7283]">
                                                    {log.action}
                                                </span>
                                            </p>
                                        </div>
                                        <span className="text-[11px] font-medium text-[#5C7283]">
                                            {log.created_at}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                )}
            </div>

            {creating && (
                <CreateUserModal
                    assignableRoles={assignableRoles}
                    colleges={colleges}
                    onClose={() => setCreating(false)}
                />
            )}

            {editingUser && (
                <EditUserModal
                    user={editingUser}
                    assignableRoles={assignableRoles}
                    colleges={colleges}
                    isSuperAdmin={isSuperAdmin}
                    onClose={() => setEditingUser(null)}
                />
            )}
        </Office>
    );
}
