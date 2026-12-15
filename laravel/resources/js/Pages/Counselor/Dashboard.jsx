import { Link, router, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import {
    CalendarDays,
    CheckCircle2,
    ChevronRight,
    Clock3,
    Flame,
    FolderOpen,
    BellRing,
    CalendarClock,
    Power,
} from "lucide-react";
import Office, { Card, Empty, Pagination } from "@/Components/Office";
import CounselorAppointmentCard from "@/Components/CounselorAppointmentCard";
import { EmotionalCheckInBadge } from "@/Components/AppointmentProgress";
import { formatSessionTime } from "@/Support/guidanceConstants";

const PRIORITY_RANK = { urgent: 4, elevated: 3, normal: 2, routine: 1 };

export default function Dashboard({ appointments, followups, stats = {} }) {
    const { auth } = usePage().props;
    const firstName =
        auth.user.full_name?.trim().split(/\s+/)[0] || "Counselor";
    const [activeFilter, setActiveFilter] = useState("all");
    const [togglingAvailability, setTogglingAvailability] = useState(false);

    const appointmentItems = appointments?.data || [];
    const followupItems = followups?.data || [];

    const pendingAcceptance = appointmentItems.filter((item) =>
        [
            "pending",
            "pending_assignment",
            "assigned",
            "assigned_pending_accept",
            "assigned_pending_counselor",
            "rescheduled",
        ].includes(item.status),
    );
    const priorityItems = appointmentItems.filter(
        (item) =>
            ["urgent", "elevated"].includes(item.priority) &&
            !["completed", "cancelled", "declined_by_student"].includes(
                item.status,
            ),
    );

    const todayIso = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Manila",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());

    const todayAgenda = appointmentItems
        .filter(
            (item) =>
                item.scheduled_date === todayIso &&
                !["cancelled", "declined_by_student"].includes(item.status),
        )
        .sort((a, b) =>
            (a.scheduled_time || "").localeCompare(b.scheduled_time || ""),
        );

    const filteredAppointments = [...appointmentItems]
        .filter((item) => {
            if (activeFilter === "pending") {
                return pendingAcceptance.some((p) => p.id === item.id);
            }
            if (activeFilter === "priority") {
                return ["urgent", "elevated"].includes(item.priority);
            }
            if (activeFilter === "confirmed") {
                return ["accepted", "confirmed"].includes(item.status);
            }
            return true;
        })
        .sort((a, b) => {
            const aActive = !["completed", "cancelled", "declined_by_student"].includes(a.status);
            const bActive = !["completed", "cancelled", "declined_by_student"].includes(b.status);
            if (aActive !== bActive) return aActive ? -1 : 1;
            const rankDiff =
                (PRIORITY_RANK[b.priority] || 0) -
                (PRIORITY_RANK[a.priority] || 0);
            if (rankDiff !== 0) return rankDiff;
            return (b.scheduled_date || "").localeCompare(
                a.scheduled_date || "",
            );
        });

    useEffect(() => {
        let refreshing = false;
        let cancelToken;
        const poll = () => {
            if (document.hidden || refreshing) return;
            refreshing = true;
            router.reload({
                only: ["appointments", "followups", "stats"],
                preserveScroll: true,
                preserveState: true,
                onCancelToken: (token) => {
                    cancelToken = token;
                },
                onFinish: () => {
                    refreshing = false;
                },
            });
        };

        const timer = setInterval(poll, 45000);
        const onVisibility = () => {
            if (!document.hidden) poll();
        };
        document.addEventListener("visibilitychange", onVisibility);

        return () => {
            clearInterval(timer);
            cancelToken?.cancel();
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, []);

    const handleToggleAvailable = () => {
        if (togglingAvailability) return;
        setTogglingAvailability(true);
        const nextAvailable = !auth.user.available;
        router.patch(
            route("availability.update", {}, false),
            {
                on_duty: nextAvailable ? true : Boolean(auth.user.on_duty),
                available: nextAvailable,
            },
            {
                preserveScroll: true,
                onFinish: () => setTogglingAvailability(false),
            },
        );
    };

    return (
        <Office
            title={`Good day, ${firstName}`}
            eyebrow={null}
            action={
                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        disabled={togglingAvailability}
                        onClick={handleToggleAvailable}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold shadow-xs transition border ${
                            auth.user.available
                                ? "bg-[#EBF4EE] text-[#2E6245] border-[#C5DFCE] hover:bg-[#DDEEE3]"
                                : "bg-white text-[#5C7283] border-[#DCE6EE] hover:bg-[#F3F6F9]"
                        }`}
                    >
                        <Power className="h-3.5 w-3.5" />
                        <span>
                            {auth.user.available
                                ? "Available for assignments"
                                : "Unavailable"}
                        </span>
                    </button>
                    <Link
                        href={route("schedule")}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#245D89] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1C4A6E] transition"
                    >
                        <CalendarDays className="h-4 w-4" />
                        <span>My Schedule</span>
                    </Link>
                </div>
            }
        >
            <div className="space-y-6">
                {/* Priority Attention Alert Strip */}
                {priorityItems.length > 0 && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-600 text-white shadow-xs">
                                <Flame className="h-5 w-5" />
                            </span>
                            <div>
                                <h2 className="text-sm font-bold text-rose-950">
                                    {priorityItems.length} Priority Student
                                    Request
                                    {priorityItems.length > 1 ? "s" : ""} Need
                                    Prompt Review
                                </h2>
                                <p className="mt-0.5 text-xs text-rose-900/85">
                                    These students indicated feeling struggling
                                    or distressed during their check-in. Review
                                    their profile and consider prioritizing
                                    their slot.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setActiveFilter("priority")}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700 transition shrink-0"
                        >
                            <span>View Priority Queue</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                )}

                {/* Actionable KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <button
                        type="button"
                        onClick={() => setActiveFilter("pending")}
                        className="text-left rounded-2xl border border-sky-100 bg-white p-5 shadow-xs hover:border-sky-300 hover:shadow-md transition flex items-center gap-4"
                    >
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock3 className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Awaiting Acceptance
                            </p>
                            <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
                                {stats.awaiting_acceptance ??
                                    pendingAcceptance.length}
                            </p>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveFilter("priority")}
                        className="text-left rounded-2xl border border-sky-100 bg-white p-5 shadow-xs hover:border-rose-300 hover:shadow-md transition flex items-center gap-4"
                    >
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
                            <Flame className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Priority Requests
                            </p>
                            <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
                                {stats.priority_pending ?? priorityItems.length}
                            </p>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveFilter("confirmed")}
                        className="text-left rounded-2xl border border-sky-100 bg-white p-5 shadow-xs hover:border-sky-300 hover:shadow-md transition flex items-center gap-4"
                    >
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Confirmed Today
                            </p>
                            <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
                                {stats.today_confirmed ?? todayAgenda.length}
                            </p>
                        </div>
                    </button>

                    <Link
                        href={`${route("counselor.cases.index")}?tab=ongoing`}
                        className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs hover:border-sky-300 hover:shadow-md transition flex items-center gap-4"
                    >
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700 border border-sky-200">
                            <FolderOpen className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Active Cases
                            </p>
                            <p className="mt-0.5 text-2xl font-extrabold text-slate-900">
                                {stats.active_cases ?? 0}
                            </p>
                        </div>
                    </Link>
                </div>

                {/* Main Split Workspace */}
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.75fr)]">
                    {/* Left: Priority-Sorted Assigned Appointments Queue */}
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2.5 rounded-2xl border border-sky-100 shadow-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {[
                                    {
                                        key: "all",
                                        label: "All Assigned",
                                        count: appointmentItems.length,
                                    },
                                    {
                                        key: "pending",
                                        label: "Needs Acceptance",
                                        count: pendingAcceptance.length,
                                    },
                                    {
                                        key: "priority",
                                        label: "Priority",
                                        count: priorityItems.length,
                                    },
                                    {
                                        key: "confirmed",
                                        label: "Confirmed",
                                        count: appointmentItems.filter((i) =>
                                            ["accepted", "confirmed"].includes(
                                                i.status,
                                            ),
                                        ).length,
                                    },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveFilter(tab.key)}
                                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                                            activeFilter === tab.key
                                                ? "bg-[#245D89] text-white shadow-xs"
                                                : "text-[#5C7283] hover:bg-[#EAF2F8]/70 hover:text-[#172B3A]"
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                                activeFilter === tab.key
                                                    ? "bg-white/25 text-white"
                                                    : "bg-slate-100 text-slate-600"
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredAppointments.length === 0 ? (
                            <Empty
                                title="No appointments match this filter"
                                children="Assigned student appointments and counseling requests will appear here automatically."
                            />
                        ) : (
                            <div className="space-y-4">
                                {filteredAppointments.map((item) => (
                                    <CounselorAppointmentCard
                                        key={item.id}
                                        item={item}
                                    />
                                ))}
                            </div>
                        )}

                        <Pagination data={appointments} />
                    </div>

                    {/* Right Rail: Today's Agenda + Flagged Follow-ups */}
                    <div className="space-y-5">
                        <Card
                            title="Today's Schedule"
                            description="Your active sessions scheduled for today."
                        >
                            {todayAgenda.length === 0 ? (
                                <p className="text-xs text-slate-500 py-3">
                                    No sessions scheduled for today.
                                </p>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {todayAgenda.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={
                                                item.case_id
                                                    ? route(
                                                          "counselor.cases.show",
                                                          item.case_id,
                                                      )
                                                    : route(
                                                          "notes.show",
                                                          item.id,
                                                      )
                                            }
                                            className="flex items-start justify-between gap-3 py-3 hover:bg-sky-50/50 rounded-lg px-2 -mx-2 transition"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-900">
                                                    {formatSessionTime(
                                                        item.scheduled_time,
                                                    ) || "Time TBD"}
                                                </p>
                                                <p className="text-xs text-slate-600 truncate mt-0.5">
                                                    {item.student?.full_name ||
                                                        "Student"}
                                                </p>
                                                <div className="mt-1">
                                                    <EmotionalCheckInBadge
                                                        checkIn={
                                                            item.emotional_checkin
                                                        }
                                                    />
                                                </div>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-slate-400 shrink-0 mt-1" />
                                        </Link>
                                    ))}
                                </div>
                            )}
                            <div className="mt-4 pt-3 border-t border-slate-100">
                                <Link
                                    href={route("schedule")}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
                                >
                                    <span>Manage Availability &amp; Calendar</span>
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        </Card>

                        <Card
                            title="Flagged Follow-Ups"
                            description="Sessions marked for upcoming follow-up."
                        >
                            {followupItems.length === 0 ? (
                                <p className="text-xs text-slate-500 py-3">
                                    No pending follow-up reminders.
                                </p>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {followupItems.slice(0, 6).map((f) => (
                                        <Link
                                            key={f.appointment_id}
                                            href={route(
                                                "notes.show",
                                                f.appointment_id,
                                            )}
                                            className="flex items-center justify-between gap-3 py-2.5 hover:bg-sky-50/50 rounded-lg px-2 -mx-2 transition"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-900 truncate">
                                                    {f.student?.full_name ||
                                                        "Student"}
                                                </p>
                                                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                                    <CalendarClock className="h-3 w-3 text-sky-600" />
                                                    <span>
                                                        Target:{" "}
                                                        {f.next_followup_date ||
                                                            "TBD"}
                                                    </span>
                                                </p>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            </div>
        </Office>
    );
}
