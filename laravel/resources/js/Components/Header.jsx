import {
    Menu as Dropdown,
    MenuButton,
    MenuItem,
    MenuItems,
} from "@headlessui/react";
import { Link, router, usePage } from "@inertiajs/react";
import {
    Bell,
    Menu as MenuIcon,
    LogOut,
    ChevronDown,
    User,
    Settings,
    KeyRound,
    CheckCircle2,
    Calendar,
    ClipboardList,
    AlertTriangle,
    CheckCheck,
    Clock,
    ArrowRight,
} from "lucide-react";

const ROLE_LABELS = {
    student: "Student",
    counselor: "Counselor",
    staff: "SWEU Staff",
    faculty: "Faculty",
    admin: "Administrator",
    super_admin: "Super Admin",
};

export default function Header({ auth, unreadCount = 0, onToggleMenu }) {
    const { unreadAlerts = [] } = usePage().props;
    const user = auth.user;
    const initial = user?.full_name?.trim()?.charAt(0)?.toUpperCase() || "U";

    const profileUrl =
        user.role === "student" && auth.permissions.includes("intake.manage")
            ? route("personal-information.edit")
            : `${route("account")}#profile`;

    const links = [
        { label: "Edit Profile", href: profileUrl, icon: User },
        {
            label: "Security & Password",
            href: `${route("account")}#security`,
            icon: KeyRound,
        },
        {
            label: "Settings & Preferences",
            href: `${route("account")}#preferences`,
            icon: Settings,
        },
    ];

    return (
        <header className="workspace-header sticky top-0 z-30 flex h-[60px] shrink-0 items-center justify-between border-b border-[#DCE6EE] bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 shadow-[0_2px_10px_rgba(23,43,58,0.04)]">
            {/* Mobile / Compact Sidebar Toggle */}
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onToggleMenu}
                    className="rounded-xl p-2 text-[#245D89] transition hover:bg-[#EAF2F8] lg:hidden"
                    aria-label="Menu"
                >
                    <MenuIcon className="h-5 w-5" />
                </button>
                <div className="hidden text-xs font-medium text-[#5C7283] sm:block">
                    Bukidnon State University &middot; Student Welfare and
                    Engagement Unit
                </div>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2.5">
                {/* Notification Bell */}
                <Dropdown as="div" className="relative">
                    <MenuButton
                        aria-label={`Notifications, ${unreadCount} unread`}
                        className="relative grid h-9 w-9 place-items-center rounded-full text-[#172B3A] transition hover:bg-[#EAF2F8] focus:outline-none"
                    >
                        <Bell className="h-[18px] w-[18px]" strokeWidth={1.8} />
                        {unreadCount > 0 && (
                            <span
                                aria-hidden="true"
                                className="absolute right-0.5 top-0.5 min-w-[16px] h-4 rounded-full bg-[#3B7A57] px-1 text-center text-[9px] font-bold leading-4 text-white ring-2 ring-white"
                            >
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </MenuButton>

                    <MenuItems className="absolute right-0 z-50 mt-2.5 w-80 sm:w-96 max-w-[calc(100vw-2rem)] origin-top-right rounded-2xl border border-[#DCE6EE] bg-white p-2.5 shadow-[0_16px_40px_rgba(23,43,58,0.12)] outline-none focus:outline-none divide-y divide-slate-100">
                        <div className="flex items-center justify-between pb-2.5 px-2">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-[#172B3A]">
                                    Notifications
                                </span>
                                {unreadCount > 0 && (
                                    <span className="rounded-full bg-[#EAF2F8] px-2 py-0.5 text-[10px] font-bold text-[#245D89]">
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>
                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        router.patch(
                                            route("alerts.mark-all-read", {}, false),
                                            {},
                                            { preserveScroll: true },
                                        );
                                    }}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#245D89] hover:text-[#1C4A6E] hover:underline transition"
                                >
                                    <CheckCheck className="h-3.5 w-3.5" />
                                    Mark all read
                                </button>
                            )}
                        </div>

                        <div className="py-2 max-h-96 overflow-y-auto space-y-1">
                            {unreadAlerts && unreadAlerts.length > 0 ? (
                                unreadAlerts.slice(0, 5).map((alert) => {
                                    const isAppt =
                                        alert.category === "appointment" ||
                                        alert.kind === "appointment";
                                    const isTesting =
                                        alert.category === "testing" ||
                                        alert.kind === "testing";
                                    const isUrgent =
                                        alert.category === "urgent" ||
                                        alert.kind === "urgent";

                                    const Icon = isUrgent
                                        ? AlertTriangle
                                        : isTesting
                                          ? ClipboardList
                                          : isAppt
                                            ? Calendar
                                            : Bell;
                                    const iconBg = isUrgent
                                        ? "bg-rose-50 text-rose-600 border-rose-200"
                                        : isTesting
                                          ? "bg-indigo-50 text-indigo-600 border-indigo-200"
                                          : isAppt
                                            ? "bg-[#EAF2F8] text-[#245D89] border-[#CFE0EE]"
                                            : "bg-slate-50 text-slate-600 border-slate-200";

                                    return (
                                        <MenuItem key={alert.id}>
                                            {({ focus }) => (
                                                <div
                                                    onClick={() => {
                                                        if (!alert.read) {
                                                            router.patch(
                                                                route(
                                                                    "alerts.update",
                                                                    alert.id,
                                                                    false,
                                                                ),
                                                                {},
                                                                {
                                                                    preserveScroll: true,
                                                                },
                                                            );
                                                        }
                                                        if (alert.action_url) {
                                                            router.visit(
                                                                alert.action_url,
                                                            );
                                                        }
                                                    }}
                                                    className={`group flex items-start gap-3 p-2.5 rounded-xl transition cursor-pointer ${
                                                        focus
                                                            ? "bg-[#EAF2F8]/80"
                                                            : "hover:bg-[#F3F6F9]"
                                                    } ${!alert.read ? "bg-[#EAF2F8]/40" : ""}`}
                                                >
                                                    <div
                                                        className={`shrink-0 mt-0.5 p-2 rounded-xl border ${iconBg}`}
                                                    >
                                                        <Icon className="h-4 w-4" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between gap-1">
                                                            <p className="text-xs font-semibold text-[#172B3A] truncate">
                                                                {alert.title ||
                                                                    "Notification"}
                                                            </p>
                                                            {!alert.read && (
                                                                <span className="h-2 w-2 rounded-full bg-[#245D89] shrink-0" />
                                                            )}
                                                        </div>
                                                        <p className="mt-0.5 text-[11px] leading-relaxed text-[#5C7283] line-clamp-2">
                                                            {alert.message}
                                                        </p>
                                                        <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                                                            <span className="capitalize text-[#245D89] font-semibold">
                                                                {alert.category ||
                                                                    alert.kind}
                                                            </span>
                                                            <span>&middot;</span>
                                                            <span className="flex items-center gap-0.5">
                                                                <Clock className="h-2.5 w-2.5" />
                                                                {alert.created_at_human ||
                                                                    "Recently"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </MenuItem>
                                    );
                                })
                            ) : (
                                <div className="py-6 px-4 text-center">
                                    <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF4EE] text-[#3B7A57]">
                                        <CheckCircle2 className="h-5 w-5" />
                                    </div>
                                    <p className="text-xs font-semibold text-[#172B3A]">
                                        All caught up
                                    </p>
                                    <p className="text-[11px] text-[#5C7283] mt-0.5">
                                        No unread notifications right now.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="pt-2 px-1">
                            <MenuItem>
                                {({ focus }) => (
                                    <Link
                                        href={route(
                                            "notifications.index",
                                            {},
                                            false,
                                        )}
                                        className={`flex items-center justify-center gap-1.5 w-full rounded-xl py-2 text-center text-xs font-semibold text-[#245D89] hover:text-[#1C4A6E] transition ${
                                            focus ? "bg-[#EAF2F8]" : ""
                                        }`}
                                    >
                                        <span>See all notifications</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                )}
                            </MenuItem>
                        </div>
                    </MenuItems>
                </Dropdown>

                {/* User Profile Menu */}
                <Dropdown as="div" className="relative">
                    <MenuButton
                        aria-label="Open profile menu"
                        className="flex items-center gap-2.5 rounded-full border border-transparent px-1.5 py-1 pr-2.5 transition hover:border-[#DCE6EE] hover:bg-[#F3F6F9] focus:outline-none"
                    >
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#245D89] font-semibold text-xs text-white shadow-xs">
                            {initial}
                        </span>
                        <div className="hidden sm:block text-left">
                            <div className="text-xs font-semibold leading-tight text-[#172B3A]">
                                {user.full_name}
                            </div>
                            <div className="text-[10px] leading-tight text-[#5C7283]">
                                {ROLE_LABELS[user.role] || user.role}
                            </div>
                        </div>
                        <ChevronDown className="h-3.5 w-3.5 text-[#5C7283]" />
                    </MenuButton>

                    <MenuItems className="absolute right-0 z-50 mt-2.5 w-72 max-w-[calc(100vw-2rem)] origin-top-right rounded-2xl border border-[#DCE6EE] bg-white p-2 shadow-[0_16px_40px_rgba(23,43,58,0.12)] outline-none focus:outline-none">
                        {/* Profile Summary Card — Matching Avatar & Palette */}
                        <div className="mb-1.5 flex items-center gap-3 rounded-xl bg-[#F3F6F9] p-3 border border-[#E6EEF4]">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#245D89] font-semibold text-sm text-white shadow-xs">
                                {initial}
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[#172B3A]">
                                    {user.full_name}
                                </p>
                                <p className="mt-0.5 truncate text-[11px] text-[#5C7283]">
                                    {user.email}
                                </p>
                            </div>
                        </div>

                        {/* Navigation Links */}
                        <div className="space-y-0.5 py-1">
                            {links.map((link) => {
                                const Icon = link.icon;
                                return (
                                    <MenuItem key={link.label}>
                                        {({ focus }) => (
                                            <Link
                                                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#172B3A] transition ${
                                                    focus
                                                        ? "bg-[#EAF2F8] text-[#1C4A6E]"
                                                        : "hover:bg-[#F3F6F9]"
                                                }`}
                                                href={link.href}
                                            >
                                                <Icon className="h-4 w-4 text-[#245D89] shrink-0" />
                                                <span>{link.label}</span>
                                            </Link>
                                        )}
                                    </MenuItem>
                                );
                            })}
                        </div>

                        {/* Sign Out Action */}
                        <div className="mt-1 border-t border-slate-100 pt-1">
                            <MenuItem>
                                {({ focus }) => (
                                    <Link
                                        href={route("logout", {}, false)}
                                        method="post"
                                        as="button"
                                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition ${
                                            focus ? "bg-rose-50" : "hover:bg-rose-50/60"
                                        }`}
                                    >
                                        <LogOut className="h-4 w-4 text-rose-500 shrink-0" />
                                        <span>Sign Out</span>
                                    </Link>
                                )}
                            </MenuItem>
                        </div>
                    </MenuItems>
                </Dropdown>
            </div>
        </header>
    );
}
