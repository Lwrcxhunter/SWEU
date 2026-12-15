import { Link, usePage } from "@inertiajs/react";
import {
    LayoutDashboard,
    Calendar,
    CalendarPlus,
    IdCard,
    ClipboardList,
    Users,
    UserCheck,
    BarChart3,
    ShieldCheck,
    LogOut,
    X,
} from "lucide-react";

export function Brand({ light = true }) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-0.5 shadow-sm ${
                    light
                        ? "bg-white/95 ring-2 ring-white/20"
                        : "bg-white ring-1 ring-slate-200"
                }`}
            >
                <img
                    src="/images/sweu-logo.png"
                    alt="BukSU SWEU Logo"
                    className="h-full w-full object-contain"
                />
            </div>
            <div className="min-w-0">
                <div
                    className={`text-[15px] font-bold tracking-tight leading-tight ${
                        light ? "text-white" : "text-[#172B3A]"
                    }`}
                >
                    BukSU SWEU
                </div>
                <div
                    className={`mt-0.5 text-[11px] font-medium leading-tight truncate ${
                        light ? "text-sky-200/80" : "text-[#5C7283]"
                    }`}
                >
                    Guidance Services
                </div>
            </div>
        </div>
    );
}

export default function Sidebar({ auth, menu, setMenu }) {
    const { url } = usePage();
    const calendarActive =
        new URLSearchParams(url.split("?")[1] || "").get("tab") === "calendar";
    const role = auth.user.role;
    const permissions = auth.permissions || [];
    const can = (perm) => permissions.includes(perm);

    const navItems = [];

    // Role-specific primary dashboard
    if (role === "student") {
        navItems.push({
            name: "student.dashboard",
            label: "Dashboard",
            icon: LayoutDashboard,
        });
    } else if (role === "counselor" && can("appointments.manage")) {
        navItems.push({
            name: "counselor.dashboard",
            label: "Dashboard",
            icon: UserCheck,
        });
        if (can("notes.manage")) {
            navItems.push({
                name: "counselor.cases.index",
                label: "Appointment",
                icon: ClipboardList,
                active:
                    route().current("counselor.cases.index") &&
                    ["", "schedule", "history"].includes(
                        new URLSearchParams(url.split("?")[1] || "").get(
                            "tab",
                        ) || "",
                    ),
            });
            navItems.push({
                name: "schedule",
                label: "My Schedule",
                icon: Calendar,
            });
            navItems.push({
                name: "counselor.cases.index",
                href: `${route("counselor.cases.index")}?tab=ongoing`,
                label: "Cases",
                icon: Users,
                active:
                    route().current("counselor.cases.index") &&
                    new URLSearchParams(url.split("?")[1] || "").get("tab") ===
                        "ongoing",
            });
            navItems.push({
                name: "analytics",
                label: "Analytics",
                icon: BarChart3,
            });
        }
    } else if (role === "staff" && can("queue.manage")) {
        navItems.push({
            name: "queue.index",
            label: "Appointments",
            icon: LayoutDashboard,
            active: route().current("queue.index") && !calendarActive,
        });
        navItems.push({
            name: "queue.index",
            params: { tab: "calendar" },
            label: "Counselor schedules",
            icon: Calendar,
            active: route().current("queue.index") && calendarActive,
        });
    } else if (
        (role === "admin" || role === "super_admin") &&
        can("users.manage")
    ) {
        navItems.push({
            name: "admin.index",
            label:
                role === "super_admin"
                    ? "Super Admin Console"
                    : "Admin & Governance",
            icon: ShieldCheck,
        });
        if (can("reports.view")) {
            navItems.push({
                name: "reports.index",
                label: "Reports & Analytics",
                ariaLabel: "Office reports",
                icon: BarChart3,
            });
        }
    }

    // Student specific links
    if (role === "student") {
        if (can("appointments.book")) {
            navItems.push({
                name: "appointments.index",
                label: "Appointments",
                icon: Calendar,
                active:
                    route().current("appointments.index") ||
                    route().current("appointments.request"),
            });
        }
        if (can("intake.manage")) {
            navItems.push({
                name: "personal-information.edit",
                label: "Profile",
                ariaLabel: "Personal Information",
                icon: IdCard,
                active:
                    route().current("personal-information.edit") ||
                    route().current("intake.edit"),
            });
        }
    }

    // Faculty specific
    if (role === "faculty" && can("testing.request")) {
        navItems.push({
            name: "testing.index",
            label: "Testing requests",
            icon: ClipboardList,
        });
    }

    // Staff additional queues
    if (role === "staff") {
        if (can("testing.manage")) {
            navItems.push({
                name: "testing.index",
                label: "Testing requests",
                icon: ClipboardList,
            });
        }
        if (can("reports.view")) {
            navItems.push({
                name: "reports.index",
                label: "Reports & Analytics",
                ariaLabel: "Office reports",
                icon: BarChart3,
            });
        }
    }

    return (
        <>
            {/* Mobile Backdrop Overlay */}
            {menu && (
                <div
                    className="fixed inset-0 z-40 bg-[#0E2438]/55 backdrop-blur-xs lg:hidden transition-opacity"
                    onClick={() => setMenu(false)}
                    aria-hidden="true"
                />
            )}

            {/* Sidebar Element */}
            <aside
                className={`workspace-sidebar fixed inset-y-0 left-0 z-50 flex w-[224px] flex-col overflow-hidden bg-gradient-to-b from-[#163854] via-[#1E4D73] to-[#1A4364] text-white border-r border-white/10 transition-transform duration-200 ease-in-out lg:z-40 lg:h-dvh lg:translate-x-0 font-['Poppins'] ${
                    menu
                        ? "translate-x-0 shadow-2xl"
                        : "-translate-x-full lg:translate-x-0"
                }`}
            >
                {/* Subtle atmospheric top glow */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -left-16 h-48 w-48 rounded-full bg-sky-300/15 blur-2xl"
                />

                {/* Header / Brand */}
                <div className="relative flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-5">
                    <Brand />
                    <button
                        type="button"
                        className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white lg:hidden"
                        onClick={() => setMenu(false)}
                        aria-label="Close menu"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Primary Quick CTA for Students (Jakob's Law) */}
                {role === "student" && can("appointments.book") && (
                    <div className="relative px-3.5 pt-4">
                        <Link
                            href={route("appointments.request")}
                            onClick={() => setMenu(false)}
                            className={`flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition shadow-sm ${
                                route().current("appointments.request")
                                    ? "bg-[#3B7A57] text-white shadow-[#0E2438]/25"
                                    : "bg-white/14 text-white border border-white/15 hover:bg-white/22 backdrop-blur-xs"
                            }`}
                        >
                            <CalendarPlus className="h-4 w-4 shrink-0" />
                            <span>Book a session</span>
                        </Link>
                    </div>
                )}

                {/* Scrollable Navigation */}
                <div className="relative min-h-0 flex-1 overflow-y-auto px-3 py-4 scrollbar-none">
                    <p className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-sky-200/55 uppercase">
                        Menu
                    </p>
                    <nav aria-label="Main navigation" className="space-y-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive =
                                item.active ?? route().current(item.name);
                            return (
                                <Link
                                    key={item.label}
                                    href={
                                        item.href ||
                                        route(item.name, item.params)
                                    }
                                    aria-label={item.ariaLabel || item.label}
                                    aria-current={isActive ? "page" : undefined}
                                    onClick={() => setMenu(false)}
                                    className={`workspace-nav-link group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-all ${
                                        isActive
                                            ? "bg-white text-[#163854] font-semibold shadow-[0_6px_18px_rgba(8,24,38,0.22)]"
                                            : "text-white/75 font-medium hover:bg-white/[0.08] hover:text-white"
                                    }`}
                                >
                                    {isActive && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#3B7A57]"
                                        />
                                    )}
                                    <Icon
                                        strokeWidth={isActive ? 2.1 : 1.75}
                                        className={`h-[18px] w-[18px] shrink-0 transition ${
                                            isActive
                                                ? "text-[#245D89]"
                                                : "text-sky-200/70 group-hover:text-white"
                                        }`}
                                    />
                                    <span className="truncate">
                                        {item.label}
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Footer with Sign Out */}
                <div
                    className="relative shrink-0 border-t border-white/10 bg-black/10 p-3"
                    data-testid="sidebar-signout"
                >
                    <Link
                        href={route("logout", {}, false)}
                        method="post"
                        as="button"
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-sky-100/80 transition hover:bg-white/[0.08] hover:text-white"
                    >
                        <LogOut className="h-4 w-4 shrink-0 text-sky-200/75" />
                        <span>Sign out</span>
                    </Link>
                </div>
            </aside>
        </>
    );
}
