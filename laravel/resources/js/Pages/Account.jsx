import { useEffect, useState } from "react";
import { Link, useForm, usePage } from "@inertiajs/react";
import Office, { Button, Errors } from "@/Components/Office";
import PasswordStrengthMeter, {
    evaluatePasswordPolicy,
} from "@/Components/PasswordStrengthMeter";
import {
    Bell,
    Building2,
    Calendar,
    Check,
    CheckCircle2,
    Copy,
    Eye,
    EyeOff,
    GraduationCap,
    KeyRound,
    Lock,
    Mail,
    Shield,
    ShieldCheck,
    Sliders,
    User,
} from "lucide-react";

const ROLE_LABELS = {
    super_admin: "Super Admin",
    admin: "Administrator",
    staff: "SWEU Staff",
    counselor: "Counselor",
    faculty: "Faculty",
    student: "Student",
};

const DATE_FORMAT_OPTIONS = [
    { value: "MMM D, YYYY", label: "MMM D, YYYY" },
    { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
    { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
    { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
];

function formatDatePreview(date, format) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    if (format === "MM/DD/YYYY") return `${mm}/${dd}/${yyyy}`;
    if (format === "YYYY-MM-DD") return `${yyyy}-${mm}-${dd}`;
    if (format === "DD/MM/YYYY") return `${dd}/${mm}/${yyyy}`;
    return `${months[date.getMonth()]} ${date.getDate()}, ${yyyy}`;
}

function ToggleSwitch({ checked, onChange, label, disabled = false }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={(e) => {
                e.stopPropagation();
                if (!disabled) onChange(!checked);
            }}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#245D89]/30 focus:ring-offset-2 ${
                checked ? "bg-[#245D89]" : "bg-[#CBD7E1]"
            } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        >
            <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    checked ? "translate-x-5" : "translate-x-0"
                }`}
            />
        </button>
    );
}

function PasswordInput({
    id,
    label,
    value,
    onChange,
    autoComplete,
    placeholder,
    error,
    required = true,
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#172B3A]">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    required={required}
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 pr-10 text-sm text-[#172B3A] outline-none transition focus:border-[#245D89] focus:ring-2 focus:ring-[#245D89]/15 ${
                        error ? "border-[#DC2626]" : "border-[#DCE6EE]"
                    }`}
                />
                <button
                    type="button"
                    onClick={() => setVisible((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={visible ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#5C7283] hover:text-[#172B3A]"
                >
                    {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
            </div>
            {error && <p className="mt-1 text-xs font-medium text-[#B91C1C]">{error}</p>}
        </div>
    );
}

export default function Account({ studentSummary = null }) {
    const { auth, integrations } = usePage().props;
    const user = auth.user;
    const roleLabel = ROLE_LABELS[user.role] || user.role;

    const [activeTab, setActiveTab] = useState("overview");
    const [copiedValue, setCopiedValue] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const hash = window.location.hash.replace("#", "");
        if (hash === "security" || hash === "password") setActiveTab("security");
        else if (hash === "preferences" || hash === "notifications") setActiveTab("preferences");
        else if (hash === "profile" || hash === "overview") setActiveTab("overview");
    }, []);

    const profileForm = useForm({
        full_name: user.full_name || "",
    });

    const preferencesForm = useForm({
        notification_refresh: user.preferences?.notification_refresh ?? true,
        appointment_alerts: user.preferences?.appointment_alerts ?? true,
        security_alerts: user.preferences?.security_alerts ?? true,
        date_format: user.preferences?.date_format ?? "MMM D, YYYY",
    });

    const passwordForm = useForm({
        current_password: "",
        password: "",
        password_confirmation: "",
    });

    const passwordPolicy = evaluatePasswordPolicy(
        passwordForm.data.password,
        passwordForm.data.password_confirmation,
    );

    const copyIdentifier = () => {
        const value = studentSummary?.school_id_number || user.email;
        if (!value || !navigator.clipboard) return;
        navigator.clipboard.writeText(value);
        setCopiedValue(true);
        setTimeout(() => setCopiedValue(false), 2000);
    };

    const tabs = [
        { id: "overview", label: "Overview & Profile", icon: User },
        { id: "security", label: "Security & Password", icon: KeyRound },
        { id: "preferences", label: "Notifications & Preferences", icon: Sliders },
    ];

    return (
        <Office title="Account Settings" eyebrow={null}>
            <div className="max-w-4xl space-y-6">
                {/* Identity Header Card */}
                <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4 min-w-0">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#245D89] text-lg font-bold text-white shadow-sm ring-4 ring-[#EAF2F8]">
                                {(user.full_name || "U").charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="truncate text-base font-bold text-[#172B3A]">
                                        {user.full_name}
                                    </h2>
                                    <span className="rounded-full border border-[#CFE0EE] bg-[#EAF2F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#1C4A6E]">
                                        {roleLabel}
                                    </span>
                                </div>
                                <p className="mt-0.5 truncate text-xs text-[#5C7283]">{user.email}</p>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#354E63]">
                                        {studentSummary?.school_id_number
                                            ? `ID: ${studentSummary.school_id_number}`
                                            : user.email}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={copyIdentifier}
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCE6EE] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#354E63] transition hover:border-[#245D89]/40 hover:bg-white"
                                    >
                                        {copiedValue ? (
                                            <>
                                                <Check className="h-3 w-3 text-[#2E6245]" />
                                                <span className="text-[#2E6245]">Copied</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3 w-3" />
                                                <span>{studentSummary?.school_id_number ? "Copy ID" : "Copy Email"}</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#E4EDF4] bg-[#F6F9FC] px-4 py-3 sm:text-right shrink-0">
                            <span className="text-[11px] font-medium text-[#5C7283]">Account Standing</span>
                            <div className="mt-0.5 flex items-center gap-1.5 sm:justify-end">
                                <span className="h-2 w-2 rounded-full bg-[#3B7A57]" />
                                <span className="text-xs font-bold text-[#172B3A]">Active &amp; Verified</span>
                            </div>
                            <span className="text-[10px] text-[#5C7283]">BukSU SWEU Portal</span>
                        </div>
                    </div>
                </section>

                {/* Tab Strip */}
                <div
                    role="tablist"
                    aria-label="Account settings sections"
                    className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#DCE6EE] bg-white p-1.5 shadow-[0_4px_16px_rgba(23,43,58,0.03)]"
                >
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveTab(tab.id)}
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

                {/* TAB 1: OVERVIEW & PROFILE */}
                {activeTab === "overview" && (
                    <div id="profile" className="grid gap-6 lg:grid-cols-5">
                        <section className="rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-[0_6px_24px_rgba(23,43,58,0.04)] lg:col-span-3">
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-[#245D89]" />
                                <h3 className="text-sm font-bold text-[#172B3A]">Display Profile</h3>
                            </div>
                            <p className="mt-1 text-xs text-[#5C7283]">
                                Update the name shown on your appointments, reports, and portal header.
                            </p>

                            <form
                                className="mt-5 space-y-4"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    profileForm.patch(route("account.profile", {}, false), {
                                        preserveScroll: true,
                                    });
                                }}
                            >
                                <div>
                                    <label
                                        htmlFor="account-full-name"
                                        className="mb-1.5 block text-xs font-semibold text-[#172B3A]"
                                    >
                                        Full Name
                                    </label>
                                    <input
                                        id="account-full-name"
                                        type="text"
                                        required
                                        maxLength={150}
                                        autoComplete="name"
                                        value={profileForm.data.full_name}
                                        onChange={(e) => profileForm.setData("full_name", e.target.value)}
                                        className="w-full rounded-xl border border-[#DCE6EE] bg-white px-3.5 py-2.5 text-sm text-[#172B3A] outline-none transition focus:border-[#245D89] focus:ring-2 focus:ring-[#245D89]/15"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-[#172B3A]">
                                        Institutional Email
                                    </label>
                                    <div className="flex items-center gap-2 rounded-xl border border-[#E4EDF4] bg-[#F6F9FC] px-3.5 py-2.5 text-sm text-[#5C7283]">
                                        <Mail className="h-4 w-4 shrink-0 text-[#5C7283]" />
                                        <span className="truncate">{user.email}</span>
                                    </div>
                                    <p className="mt-1 text-[11px] text-[#5C7283]">
                                        Managed by BukSU SWEU Administration.
                                    </p>
                                </div>

                                <Errors errors={profileForm.errors} />

                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <Button disabled={profileForm.processing}>
                                        {profileForm.processing ? "Saving..." : "Save Profile"}
                                    </Button>
                                    {profileForm.recentlySuccessful && (
                                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E6245]">
                                            <CheckCircle2 className="h-4 w-4" />
                                            Saved
                                        </span>
                                    )}
                                </div>
                            </form>
                        </section>

                        <div className="space-y-4 lg:col-span-2">
                            {/* Role-Specific Context Card */}
                            {user.role === "student" && (
                                <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                                    <div className="flex items-center gap-2">
                                        <GraduationCap className="h-4 w-4 text-[#245D89]" />
                                        <h3 className="text-sm font-bold text-[#172B3A]">Student Intake Profile</h3>
                                    </div>
                                    <dl className="mt-4 space-y-3 text-xs">
                                        <div>
                                            <dt className="text-[11px] font-medium text-[#5C7283]">College</dt>
                                            <dd className="mt-0.5 font-semibold text-[#172B3A]">
                                                {studentSummary?.college || "Not yet completed"}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] font-medium text-[#5C7283]">Program &amp; Year</dt>
                                            <dd className="mt-0.5 font-semibold text-[#172B3A]">
                                                {[
                                                    studentSummary?.program,
                                                    studentSummary?.year_level ? `Year ${studentSummary.year_level}` : null,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" · ") || "Complete intake to fill"}
                                            </dd>
                                        </div>
                                    </dl>
                                    {auth.permissions?.includes("intake.manage") && (
                                        <Link
                                            href={route("intake.edit")}
                                            className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-[#CFE0EE] bg-[#EAF2F8] px-3.5 py-2 text-xs font-semibold text-[#1C4A6E] transition hover:bg-[#DCEAF5]"
                                        >
                                            Edit Personal &amp; Medical Info
                                        </Link>
                                    )}
                                </section>
                            )}

                            {user.role === "counselor" && (
                                <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="h-4 w-4 text-[#245D89]" />
                                        <h3 className="text-sm font-bold text-[#172B3A]">Counselor Assignment</h3>
                                    </div>
                                    <dl className="mt-4 space-y-3 text-xs">
                                        <div>
                                            <dt className="text-[11px] font-medium text-[#5C7283]">Designation</dt>
                                            <dd className="mt-0.5 font-semibold text-[#172B3A]">
                                                {user.designation || "SWEU Counselor"}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] font-medium text-[#5C7283]">Designated Colleges</dt>
                                            <dd className="mt-1 flex flex-wrap gap-1.5">
                                                {user.college_codes?.length ? (
                                                    user.college_codes.map((code) => (
                                                        <span
                                                            key={code}
                                                            className="rounded-md border border-[#CFE0EE] bg-[#EAF2F8] px-2 py-0.5 text-[11px] font-semibold text-[#1C4A6E]"
                                                        >
                                                            {code}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-[#5C7283]">Unmapped</span>
                                                )}
                                            </dd>
                                        </div>
                                    </dl>
                                    <Link
                                        href={route("schedule")}
                                        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#CFE0EE] bg-[#EAF2F8] px-3.5 py-2 text-xs font-semibold text-[#1C4A6E] transition hover:bg-[#DCEAF5]"
                                    >
                                        <Calendar className="h-3.5 w-3.5" />
                                        Manage Counseling Schedule
                                    </Link>
                                </section>
                            )}

                            {(user.role === "admin" || user.role === "super_admin") && (
                                <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck className="h-4 w-4 text-[#245D89]" />
                                        <h3 className="text-sm font-bold text-[#172B3A]">
                                            {user.role === "super_admin" ? "System Governance" : "Administration Scope"}
                                        </h3>
                                    </div>
                                    <p className="mt-2 text-xs leading-relaxed text-[#5C7283]">
                                        {user.role === "super_admin"
                                            ? "Full authority over Admin/Super Admin accounts, role permission grants, and governance audit logs."
                                            : "Manage student, staff, faculty, and counselor accounts, college mappings, and office reports."}
                                    </p>
                                    <Link
                                        href={route("admin.index")}
                                        className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-[#CFE0EE] bg-[#EAF2F8] px-3.5 py-2 text-xs font-semibold text-[#1C4A6E] transition hover:bg-[#DCEAF5]"
                                    >
                                        Open User Console
                                    </Link>
                                </section>
                            )}

                            {/* Institutional Sign-In Status */}
                            <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF2F8] text-[#245D89]">
                                            <Shield className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <h4 className="text-xs font-bold text-[#172B3A]">
                                                BukSU Single Sign-On
                                            </h4>
                                            <p className="text-[11px] text-[#5C7283]">
                                                {user.google_linked
                                                    ? "Google Workspace account linked"
                                                    : integrations?.google?.enabled
                                                      ? "Google SSO available at sign-in"
                                                      : "Protected by email & password"}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#CBE4D5] bg-[#EBF4EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#2E6245]">
                                        <CheckCircle2 className="h-3 w-3" />
                                        {user.google_linked ? "Linked" : "Active"}
                                    </span>
                                </div>
                            </section>
                        </div>
                    </div>
                )}

                {/* TAB 2: SECURITY & PASSWORD */}
                {activeTab === "security" && (
                    <div id="security" className="grid gap-6 lg:grid-cols-5">
                        <section className="rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-[0_6px_24px_rgba(23,43,58,0.04)] lg:col-span-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <Lock className="h-4 w-4 text-[#245D89]" />
                                    <h3 className="text-sm font-bold text-[#172B3A]">Change Password</h3>
                                </div>
                                {user.password_changed_at && (
                                    <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#5C7283]">
                                        Updated {user.password_changed_at}
                                    </span>
                                )}
                            </div>
                            <p className="mt-1 text-xs text-[#5C7283]">
                                Choose a strong, unique password you don’t use elsewhere.
                            </p>

                            {passwordForm.recentlySuccessful && (
                                <div
                                    role="status"
                                    className="mt-4 flex items-center gap-2 rounded-xl border border-[#CBE4D5] bg-[#EBF4EE] px-3.5 py-2.5 text-xs font-medium text-[#2E6245]"
                                >
                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                    <span>Password updated successfully.</span>
                                </div>
                            )}

                            <form
                                className="mt-5 space-y-4"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    passwordForm.put(route("password.update", {}, false), {
                                        preserveScroll: true,
                                        onSuccess: () => passwordForm.reset(),
                                    });
                                }}
                            >
                                <PasswordInput
                                    id="current-password"
                                    label="Current Password"
                                    value={passwordForm.data.current_password}
                                    onChange={(val) => passwordForm.setData("current_password", val)}
                                    autoComplete="current-password"
                                    placeholder="Enter your current password"
                                    error={passwordForm.errors.current_password}
                                />

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <PasswordInput
                                        id="new-password"
                                        label="New Password"
                                        value={passwordForm.data.password}
                                        onChange={(val) => passwordForm.setData("password", val)}
                                        autoComplete="new-password"
                                        placeholder="At least 12 characters"
                                        error={passwordForm.errors.password}
                                    />
                                    <PasswordInput
                                        id="confirm-new-password"
                                        label="Confirm New Password"
                                        value={passwordForm.data.password_confirmation}
                                        onChange={(val) =>
                                            passwordForm.setData("password_confirmation", val)
                                        }
                                        autoComplete="new-password"
                                        placeholder="Re-enter new password"
                                        error={passwordForm.errors.password_confirmation}
                                    />
                                </div>

                                <PasswordStrengthMeter
                                    password={passwordForm.data.password}
                                    confirmPassword={passwordForm.data.password_confirmation}
                                />

                                <div className="pt-2">
                                    <Button
                                        disabled={
                                            passwordForm.processing ||
                                            !passwordForm.data.current_password ||
                                            !passwordPolicy.meetsPolicy
                                        }
                                    >
                                        {passwordForm.processing ? "Updating..." : "Update Password"}
                                    </Button>
                                </div>
                            </form>
                        </section>

                        <section className="rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-[0_6px_24px_rgba(23,43,58,0.04)] lg:col-span-2 space-y-4">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="h-4 w-4 text-[#245D89]" />
                                <h3 className="text-sm font-bold text-[#172B3A]">Security Standards</h3>
                            </div>
                            <ul className="space-y-3 text-xs text-[#5C7283]">
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B7A57]" />
                                    <span>
                                        Minimum <strong className="text-[#172B3A]">12 characters</strong> with
                                        uppercase, lowercase, and at least one number.
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B7A57]" />
                                    <span>
                                        Sessions are verified against your active role permissions on every
                                        request.
                                    </span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B7A57]" />
                                    <span>
                                        Forgot your password? Contact SWEU Administration for a verified
                                        temporary reset.
                                    </span>
                                </li>
                            </ul>
                        </section>
                    </div>
                )}

                {/* TAB 3: NOTIFICATIONS & PREFERENCES */}
                {activeTab === "preferences" && (
                    <section
                        id="preferences"
                        className="rounded-2xl border border-[#DCE6EE] bg-white p-6 shadow-[0_6px_24px_rgba(23,43,58,0.04)]"
                    >
                        <div className="flex items-center gap-2">
                            <Bell className="h-4 w-4 text-[#245D89]" />
                            <h3 className="text-sm font-bold text-[#172B3A]">
                                Notifications &amp; Portal Preferences
                            </h3>
                        </div>
                        <p className="mt-1 text-xs text-[#5C7283]">
                            Control how alerts update while you work and how dates appear across your workspace.
                        </p>

                        <form
                            className="mt-5 space-y-3.5"
                            onSubmit={(e) => {
                                e.preventDefault();
                                preferencesForm.patch(route("account.preferences", {}, false), {
                                    preserveScroll: true,
                                });
                            }}
                        >
                            {[
                                {
                                    key: "notification_refresh",
                                    title: "Automatic Notification Refresh",
                                    description:
                                        "Keep the unread bell count refreshed automatically while your workspace is open.",
                                    onLabel: "Auto-refresh on",
                                    offLabel: "Manual only",
                                },
                                {
                                    key: "appointment_alerts",
                                    title: "Appointment & Schedule Alerts",
                                    description:
                                        "Receive updates for counselor assignments, confirmations, and follow-up sessions.",
                                    onLabel: "Active",
                                    offLabel: "Muted",
                                },
                                {
                                    key: "security_alerts",
                                    title: "Security & Account Notices",
                                    description:
                                        "Important notices about password updates, role changes, and account access.",
                                    onLabel: "Active",
                                    offLabel: "Muted",
                                },
                            ].map((item) => {
                                const enabled = Boolean(preferencesForm.data[item.key]);
                                return (
                                    <div
                                        key={item.key}
                                        onClick={() => preferencesForm.setData(item.key, !enabled)}
                                        className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#DCE6EE] bg-[#FAFBFD] p-4 transition hover:border-[#245D89]/40 hover:bg-white"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="text-xs font-bold text-[#172B3A]">
                                                    {item.title}
                                                </h4>
                                                <span
                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                        enabled
                                                            ? "bg-[#EBF4EE] text-[#2E6245]"
                                                            : "bg-[#EEF2F6] text-[#5C7283]"
                                                    }`}
                                                >
                                                    {enabled ? item.onLabel : item.offLabel}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs text-[#5C7283]">
                                                {item.description}
                                            </p>
                                        </div>
                                        <ToggleSwitch
                                            checked={enabled}
                                            onChange={(val) => preferencesForm.setData(item.key, val)}
                                            label={item.title}
                                        />
                                    </div>
                                );
                            })}

                            {/* Date Format Selector */}
                            <div className="flex flex-col gap-3 rounded-xl border border-[#DCE6EE] bg-[#FAFBFD] p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="text-xs font-bold text-[#172B3A]">
                                            Date Display Format
                                        </h4>
                                        <span className="rounded-full bg-[#EAF2F8] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1C4A6E]">
                                            Preview:{" "}
                                            {formatDatePreview(
                                                new Date(),
                                                preferencesForm.data.date_format,
                                            )}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs text-[#5C7283]">
                                        Preferred date style across appointment cards and logs.
                                    </p>
                                </div>
                                <select
                                    value={preferencesForm.data.date_format}
                                    onChange={(e) =>
                                        preferencesForm.setData("date_format", e.target.value)
                                    }
                                    className="rounded-xl border border-[#DCE6EE] bg-white px-3 py-2 text-xs font-semibold text-[#172B3A] outline-none transition focus:border-[#245D89] focus:ring-2 focus:ring-[#245D89]/15"
                                >
                                    {DATE_FORMAT_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <Errors errors={preferencesForm.errors} />

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Button disabled={preferencesForm.processing}>
                                    {preferencesForm.processing ? "Saving..." : "Save Preferences"}
                                </Button>
                                {preferencesForm.recentlySuccessful && (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E6245]">
                                        <CheckCircle2 className="h-4 w-4" />
                                        Preferences saved
                                    </span>
                                )}
                            </div>
                        </form>
                    </section>
                )}
            </div>
        </Office>
    );
}
