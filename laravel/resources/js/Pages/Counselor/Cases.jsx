import { Link, router } from "@inertiajs/react";
import {
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Search,
    SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import Office, { Badge, Empty } from "@/Components/Office";
import ConfirmationModal from "@/Components/ConfirmationModal";
import { EmotionalCheckInBadge } from "@/Components/AppointmentProgress";

const formatType = (value) =>
    (value || "Individual Counseling").replaceAll("_", " ");

const formatDate = (value) => {
    if (!value) return "Not assigned";
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime())
        ? "Not assigned"
        : new Intl.DateTimeFormat("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
          }).format(date);
};

const localDate = (date = new Date()) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const formatTime = (value) => {
    if (!value) return "Time to be scheduled";
    const [hour, minute] = value.split(":").map(Number);
    return new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(2000, 0, 1, hour, minute));
};

function CaseList({ cases, tab }) {
    const [activeTab, setActiveTab] = useState(
        ["ongoing", "hold", "closed"].includes(tab) ? tab : "ongoing",
    );
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState("all");
    const categories = [
        ...new Set(cases.data.map((record) => record.category).filter(Boolean)),
    ];
    const records = useMemo(
        () =>
            cases.data.filter((record) => {
                const statusMatch =
                    activeTab === "closed"
                        ? record.status === "closed"
                        : activeTab === "hold"
                          ? ["hold", "on_hold"].includes(record.status)
                          : ["open", "follow_up"].includes(record.status);
                const search = query.trim().toLowerCase();
                const queryMatch =
                    !search ||
                    [
                        record.student_name,
                        record.student_id_number,
                        record.case_number,
                        record.category,
                    ]
                        .filter(Boolean)
                        .some((value) => value.toLowerCase().includes(search));
                return (
                    statusMatch &&
                    (filter === "all" || record.category === filter) &&
                    queryMatch
                );
            }),
        [activeTab, cases.data, filter, query],
    );

    return (
        <Office title="Counseling Cases" eyebrow={null}>
            <section className="rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-[0_6px_24px_rgba(23,43,58,0.04)] md:p-5">
                <div className="flex items-center gap-2 border-b border-slate-100">
                    {[
                        ["ongoing", "Ongoing"],
                        ["hold", "On Hold"],
                        ["closed", "Closed"],
                    ].map(([value, name]) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => {
                                setActiveTab(value);
                                setQuery("");
                                setFilter("all");
                            }}
                            className={`border-b-2 px-3.5 py-2.5 text-xs font-semibold transition ${
                                activeTab === value
                                    ? "border-[#245D89] text-[#172B3A]"
                                    : "border-transparent text-[#5C7283] hover:text-[#172B3A]"
                            }`}
                        >
                            {name}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2.5 py-4">
                    <label className="relative min-w-[220px] flex-1">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C7283]" />
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search by student name, ID, or case number..."
                            className="control pl-9 text-xs"
                        />
                    </label>
                    <label className="relative">
                        <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#245D89]" />
                        <select
                            value={filter}
                            onChange={(event) => setFilter(event.target.value)}
                            className="control min-w-[130px] pl-9 text-xs capitalize"
                        >
                            <option value="all">All categories</option>
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {formatType(category)}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                {records.length === 0 ? (
                    <Empty title="No counseling cases">
                        No cases match the selected tab or search filter.
                    </Empty>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] text-left text-xs">
                            <thead className="border-y border-[#DCE6EE] bg-[#F3F6F9] text-[#5C7283]">
                                <tr>
                                    {[
                                        "Student",
                                        "Case Type",
                                        "Opened",
                                        "Status",
                                        "Action",
                                    ].map((heading) => (
                                        <th
                                            key={heading}
                                            className="px-4 py-3 font-semibold"
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {records.map((record) => (
                                    <tr
                                        key={record.id}
                                        className="transition-colors hover:bg-[#F8FBFD]"
                                    >
                                        <td className="px-4 py-3.5">
                                            <p className="font-semibold text-[#172B3A]">
                                                {record.student_name}
                                            </p>
                                            {record.case_number && (
                                                <p className="text-[11px] text-[#5C7283]">
                                                    {record.case_number}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3.5 capitalize text-[#5C7283]">
                                            {formatType(record.category)}
                                        </td>
                                        <td className="px-4 py-3.5 text-[#5C7283]">
                                            {formatDate(record.opened_at)}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <Badge
                                                value={
                                                    record.status === "open" ||
                                                    record.status === "follow_up"
                                                        ? "ongoing"
                                                        : record.status
                                                }
                                            />
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <Link
                                                href={route(
                                                    "counselor.cases.show",
                                                    record.id,
                                                )}
                                                className="inline-flex items-center rounded-lg border border-[#CFE0EE] bg-white px-3 py-1.5 font-semibold text-[#245D89] transition hover:bg-[#EAF2F8]"
                                            >
                                                Open case
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="flex items-center justify-between px-1 pt-4 text-[11px] text-[#5C7283]">
                    <span>
                        Showing {records.length} of {cases.total} cases
                    </span>
                    {cases.last_page > 1 && (
                        <div className="flex gap-1">
                            <button
                                type="button"
                                disabled={!cases.prev_page_url}
                                onClick={() => router.get(cases.prev_page_url)}
                                className="grid h-7 w-7 place-items-center rounded-lg border border-[#DCE6EE] bg-white text-[#172B3A] disabled:opacity-40"
                            >
                                &lsaquo;
                            </button>
                            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#245D89] font-semibold text-white">
                                {cases.current_page}
                            </span>
                            <button
                                type="button"
                                disabled={!cases.next_page_url}
                                onClick={() => router.get(cases.next_page_url)}
                                className="grid h-7 w-7 place-items-center rounded-lg border border-[#DCE6EE] bg-white text-[#172B3A] disabled:opacity-40"
                            >
                                &rsaquo;
                            </button>
                        </div>
                    )}
                </div>
            </section>
        </Office>
    );
}

function AppointmentStatus({ status }) {
    const confirmed = ["accepted", "confirmed", "completed"].includes(status);
    const pending = [
        "pending",
        "pending_assignment",
        "assigned",
        "assigned_pending_counselor",
        "assigned_pending_accept",
        "counselor_accepted_pending_student",
        "rescheduled",
        "reassignment_requested",
    ].includes(status);
    const label = confirmed
        ? status === "completed"
            ? "Completed"
            : "Confirmed"
        : status === "counselor_accepted_pending_student"
          ? "Awaiting student"
          : status === "assigned_pending_counselor"
            ? "Needs acceptance"
            : (status || "Pending").replaceAll("_", " ");

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                confirmed
                    ? "border-[#C5DFCE] bg-[#EBF4EE] text-[#2E6245]"
                    : pending
                      ? "border-amber-200 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-slate-100 text-slate-600"
            }`}
        >
            {confirmed ? (
                <CheckCircle2 className="h-3 w-3" />
            ) : pending ? (
                <Clock3 className="h-3 w-3" />
            ) : null}
            <span className="capitalize">{label}</span>
        </span>
    );
}

function AppointmentTable({
    appointments,
    emptyMessage,
    onAction,
    processingId,
}) {
    return appointments.length === 0 ? (
        <div className="border-t border-slate-100 px-5 py-10 text-center text-xs text-[#5C7283]">
            {emptyMessage}
        </div>
    ) : (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
                <thead className="border-y border-[#DCE6EE] bg-[#F3F6F9] text-[#5C7283]">
                    <tr>
                        {[
                            "Date & Time",
                            "Student",
                            "Check-In / Type",
                            "Status",
                            "Actions",
                        ].map((heading) => (
                            <th
                                key={heading}
                                className="px-4 py-3 font-semibold"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {appointments.map((appointment) => {
                        const canAccept = [
                            "assigned_pending_counselor",
                            "assigned",
                            "assigned_pending_accept",
                            "rescheduled",
                        ].includes(appointment.status);
                        const closed = [
                            "completed",
                            "cancelled",
                            "declined_by_student",
                        ].includes(appointment.status);
                        const busy = processingId === appointment.id;

                        return (
                            <tr
                                key={appointment.id}
                                className="transition-colors hover:bg-[#F8FBFD]"
                            >
                                <td className="px-4 py-3.5">
                                    <p className="font-semibold text-[#172B3A]">
                                        {formatDate(appointment.scheduled_date)}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-[#5C7283]">
                                        {formatTime(appointment.scheduled_time)}
                                    </p>
                                </td>
                                <td className="px-4 py-3.5">
                                    <div className="flex items-center gap-2.5">
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EAF2F8] text-[11px] font-bold text-[#245D89]">
                                            {(appointment.student_name || "?")
                                                .trim()
                                                .split(/\s+/)
                                                .slice(0, 2)
                                                .map((part) => part.charAt(0))
                                                .join("")
                                                .toUpperCase()}
                                        </span>
                                        <span className="font-semibold text-[#172B3A]">
                                            {appointment.student_name}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-4 py-3.5 space-y-1">
                                    <span className="block font-medium capitalize text-[#5C7283]">
                                        {formatType(appointment.type)}
                                    </span>
                                    <EmotionalCheckInBadge
                                        checkIn={appointment.emotional_checkin}
                                    />
                                </td>
                                <td className="px-4 py-3.5">
                                    <AppointmentStatus
                                        status={appointment.status}
                                    />
                                </td>
                                <td className="px-4 py-3.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Link
                                            href={
                                                appointment.case_id
                                                    ? route(
                                                          "counselor.cases.show",
                                                          appointment.case_id,
                                                      )
                                                    : route(
                                                          "notes.show",
                                                          appointment.id,
                                                      )
                                            }
                                            className="rounded-lg border border-[#CFE0EE] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#245D89] transition hover:bg-[#EAF2F8]"
                                        >
                                            View
                                        </Link>
                                        {canAccept && (
                                            <button
                                                type="button"
                                                disabled={busy}
                                                onClick={() =>
                                                    onAction(
                                                        appointment,
                                                        appointment.status ===
                                                            "assigned_pending_counselor"
                                                            ? "counselor_accept"
                                                            : "accept",
                                                    )
                                                }
                                                className="rounded-lg bg-[#245D89] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1C4A6E] disabled:opacity-50"
                                            >
                                                Accept
                                            </button>
                                        )}
                                        {!closed && (
                                            <button
                                                type="button"
                                                disabled={busy}
                                                onClick={() =>
                                                    onAction(
                                                        appointment,
                                                        "cancel",
                                                    )
                                                }
                                                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function AppointmentSchedule({
    appointments = [],
    historyAppointments = [],
    tab = "schedule",
}) {
    const [selectedDate, setSelectedDate] = useState(localDate);
    const [showAllDates, setShowAllDates] = useState(true);
    const [pendingConfirm, setPendingConfirm] = useState(null);
    const [processingId, setProcessingId] = useState(null);
    const [actionErrors, setActionErrors] = useState({});

    const visibleUpcoming = useMemo(() => {
        const list = showAllDates
            ? appointments
            : appointments.filter((a) => a.scheduled_date === selectedDate);
        return [...list].sort((a, b) =>
            `${a.scheduled_date} ${a.scheduled_time}`.localeCompare(
                `${b.scheduled_date} ${b.scheduled_time}`,
            ),
        );
    }, [appointments, selectedDate, showAllDates]);

    const runAction = (appointment, action) => {
        if (action === "cancel") {
            setActionErrors({});
            setPendingConfirm({ appointment, action });
            return;
        }
        setProcessingId(appointment.id);
        router.patch(
            route("appointments.update", appointment.id, false),
            { action, version: appointment.version || 1 },
            {
                preserveScroll: true,
                onFinish: () => setProcessingId(null),
            },
        );
    };

    const confirmPendingAction = () => {
        if (!pendingConfirm) return;
        const { appointment, action } = pendingConfirm;
        setProcessingId(appointment.id);
        router.patch(
            route("appointments.update", appointment.id, false),
            { action, version: appointment.version || 1 },
            {
                preserveScroll: true,
                onSuccess: () => setPendingConfirm(null),
                onError: (errors) => setActionErrors(errors),
                onFinish: () => setProcessingId(null),
            },
        );
    };

    return (
        <Office title="Appointments" eyebrow={null}>
            <ConfirmationModal
                open={!!pendingConfirm}
                title="Cancel this appointment?"
                description="The student will be notified that this session has been cancelled."
                confirmLabel="Cancel appointment"
                processingLabel="Cancelling..."
                destructive
                processing={Boolean(processingId)}
                errors={actionErrors}
                onConfirm={confirmPendingAction}
                onClose={() => setPendingConfirm(null)}
            />

            <div className="space-y-4">
                <div className="inline-flex items-center gap-1 rounded-xl border border-[#DCE6EE] bg-white p-1 shadow-xs">
                    <Link
                        href={`${route("counselor.cases.index")}?tab=schedule`}
                        aria-current={tab === "schedule" ? "page" : undefined}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                            tab === "schedule"
                                ? "bg-[#245D89] text-white shadow-xs"
                                : "text-[#5C7283] hover:bg-[#EAF2F8]/60 hover:text-[#172B3A]"
                        }`}
                    >
                        Active Schedule ({appointments.length})
                    </Link>
                    <Link
                        href={`${route("counselor.cases.index")}?tab=history`}
                        aria-current={tab === "history" ? "page" : undefined}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                            tab === "history"
                                ? "bg-[#245D89] text-white shadow-xs"
                                : "text-[#5C7283] hover:bg-[#EAF2F8]/60 hover:text-[#172B3A]"
                        }`}
                    >
                        History ({historyAppointments.length})
                    </Link>
                </div>

                <section className="overflow-hidden rounded-2xl border border-[#DCE6EE] bg-white shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                    {tab === "history" ? (
                        <AppointmentTable
                            appointments={historyAppointments}
                            emptyMessage="No completed or cancelled appointments yet."
                            onAction={runAction}
                            processingId={processingId}
                        />
                    ) : (
                        <>
                            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowAllDates(true)}
                                        className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                            showAllDates
                                                ? "bg-[#EAF2F8] text-[#245D89]"
                                                : "border border-[#DCE6EE] bg-white text-[#5C7283] hover:text-[#172B3A]"
                                        }`}
                                    >
                                        All upcoming
                                    </button>
                                    <div className="inline-flex h-9 items-center overflow-hidden rounded-xl border border-[#DCE6EE] bg-white">
                                        <button
                                            type="button"
                                            aria-label="Previous day"
                                            onClick={() => {
                                                setShowAllDates(false);
                                                setSelectedDate((current) => {
                                                    const date = new Date(
                                                        `${current}T12:00:00`,
                                                    );
                                                    date.setDate(
                                                        date.getDate() - 1,
                                                    );
                                                    return localDate(date);
                                                });
                                            }}
                                            className="grid h-9 w-9 place-items-center text-[#5C7283] transition hover:bg-[#F3F6F9]"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        <label
                                            onClick={() =>
                                                setShowAllDates(false)
                                            }
                                            className={`relative flex h-full min-w-36 cursor-pointer items-center justify-center gap-1.5 px-2 text-xs font-semibold ${
                                                !showAllDates
                                                    ? "text-[#245D89]"
                                                    : "text-[#5C7283]"
                                            }`}
                                        >
                                            <CalendarDays className="h-3.5 w-3.5 text-[#245D89]" />
                                            <span>
                                                {formatDate(selectedDate)}
                                            </span>
                                            <input
                                                type="date"
                                                aria-label="Choose appointment date"
                                                value={selectedDate}
                                                onChange={(event) => {
                                                    setShowAllDates(false);
                                                    setSelectedDate(
                                                        event.target.value,
                                                    );
                                                }}
                                                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                            />
                                        </label>
                                        <button
                                            type="button"
                                            aria-label="Next day"
                                            onClick={() => {
                                                setShowAllDates(false);
                                                setSelectedDate((current) => {
                                                    const date = new Date(
                                                        `${current}T12:00:00`,
                                                    );
                                                    date.setDate(
                                                        date.getDate() + 1,
                                                    );
                                                    return localDate(date);
                                                });
                                            }}
                                            className="grid h-9 w-9 place-items-center text-[#5C7283] transition hover:bg-[#F3F6F9]"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <AppointmentTable
                                appointments={visibleUpcoming}
                                emptyMessage={
                                    showAllDates
                                        ? "No upcoming appointments scheduled."
                                        : "No appointments scheduled for this day."
                                }
                                onAction={runAction}
                                processingId={processingId}
                            />
                        </>
                    )}
                </section>
            </div>
        </Office>
    );
}

export default function Cases(props) {
    return ["schedule", "history"].includes(props.tab) ? (
        <AppointmentSchedule {...props} />
    ) : (
        <CaseList {...props} />
    );
}
