import { Link, usePage } from "@inertiajs/react";
import Office, { StatusBadge } from "@/Components/Office";
import {
    AppointmentProgress,
    EmotionalCheckInBadge,
} from "@/Components/AppointmentProgress";
import {
    CalendarPlus,
    CheckCircle2,
    ChevronRight,
    Clock,
    MapPin,
    Video,
    UserCheck,
    AlertCircle,
    FileEdit,
    Calendar,
} from "lucide-react";
import { formatSessionTime, parseDateBadge } from "@/Support/guidanceConstants";
import FollowUpBanner from "./FollowUpBanner";

export default function Dashboard({
    student,
    summary = {},
    followUps = [],
    activeAppointments = [],
}) {
    const { auth } = usePage().props;
    const firstName = auth.user.full_name.trim().split(/\s+/)[0];
    const hasIntake = Boolean(student?.intake_record?.signed_agreement);

    const activeCount =
        summary.active_appointments ?? activeAppointments.length;
    const confirmedCount = summary.scheduled_appointments ?? 0;

    const awaitingConfirmation = activeAppointments.filter(
        (a) =>
            a.status === "counselor_accepted_pending_student" &&
            a.type !== "follow_up",
    );

    const hero = (
        <section className="relative mb-6 overflow-hidden rounded-2xl shadow-[0_12px_32px_rgba(23,43,58,0.12)]">
            <img
                src="/images/sweu-building.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#173B59]/94 via-[#245D89]/88 to-[#2E6B66]/82"
            />

            <div className="relative flex flex-col gap-5 px-6 py-7 sm:px-8 sm:py-8 md:flex-row md:items-center md:justify-between">
                <div className="space-y-3">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[30px]">
                            Hi, {firstName}
                        </h1>
                        <p className="mt-1 text-sm text-white/85">
                            How can we support you today?
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        {hasIntake ? (
                            <Link
                                href={route("personal-information.edit")}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-medium text-white backdrop-blur-xs transition hover:bg-white/25"
                            >
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                                <span>Profile ready</span>
                                <span className="text-white/60">·</span>
                                <span className="underline decoration-white/50 underline-offset-2">
                                    Edit
                                </span>
                            </Link>
                        ) : (
                            <Link
                                href={route("personal-information.edit")}
                                className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/95 px-3 py-1 font-semibold text-slate-900 transition hover:bg-amber-300"
                            >
                                <FileEdit className="h-3.5 w-3.5" />
                                <span>Complete your profile first</span>
                            </Link>
                        )}

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 font-medium text-white/90 backdrop-blur-xs">
                            <Calendar className="h-3.5 w-3.5 text-white/75" />
                            <span>
                                {activeCount} active &middot; {confirmedCount}{" "}
                                confirmed
                            </span>
                        </span>
                    </div>
                </div>

                {auth.permissions.includes("appointments.book") && (
                    <div className="shrink-0">
                        <Link
                            href={
                                hasIntake
                                    ? route("appointments.request")
                                    : route("personal-information.edit")
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1C4A6E] shadow-md transition hover:bg-[#EAF2F8] active:scale-[0.98]"
                        >
                            <CalendarPlus className="h-4 w-4 text-[#245D89]" />
                            <span>
                                {hasIntake
                                    ? "Book a session"
                                    : "Complete profile"}
                            </span>
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );

    return (
        <Office title="Dashboard" hero={hero}>
            <div className="space-y-6">
                {/* Follow-up sessions awaiting response */}
                <FollowUpBanner appointments={followUps} />

                {/* Initial appointments awaiting student confirmation */}
                {awaitingConfirmation.length > 0 && (
                    <div className="rounded-2xl border border-[#CFE0EE] bg-[#EAF2F8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#245D89] text-white">
                                <AlertCircle className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-[#172B3A]">
                                    {awaitingConfirmation.length === 1
                                        ? "Your schedule is ready to confirm"
                                        : `${awaitingConfirmation.length} schedules are ready to confirm`}
                                </p>
                                <p className="text-xs text-[#5C7283]">
                                    Accept your counselor&apos;s schedule to
                                    finalize your session.
                                </p>
                            </div>
                        </div>
                        <Link
                            href={route("appointments.index")}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#245D89] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1C4A6E] shrink-0"
                        >
                            <span>Confirm now</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                )}

                {/* Your Appointments */}
                <section className="space-y-3">
                    <div className="flex items-center justify-between px-0.5">
                        <h2 className="text-base font-bold text-[#172B3A]">
                            Your appointments
                        </h2>
                        <Link
                            href={route("appointments.index")}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#245D89] hover:text-[#1C4A6E] transition"
                        >
                            <span>View all</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {activeAppointments.length === 0 ? (
                        <div className="rounded-2xl border border-[#DCE6EE] bg-white px-6 py-10 text-center shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#EAF2F8] text-[#245D89]">
                                <Calendar className="h-6 w-6" />
                            </div>
                            <p className="mt-3 text-sm font-semibold text-[#172B3A]">
                                No active appointments
                            </p>
                            <p className="mt-1 text-xs text-[#5C7283]">
                                {hasIntake
                                    ? "Book a confidential session whenever you need someone to talk to."
                                    : "Finish your quick profile first, then choose a date and time."}
                            </p>
                            {auth.permissions.includes("appointments.book") && (
                                <Link
                                    href={
                                        hasIntake
                                            ? route("appointments.request")
                                            : route("personal-information.edit")
                                    }
                                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#245D89] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1C4A6E]"
                                >
                                    <CalendarPlus className="h-4 w-4" />
                                    <span>
                                        {hasIntake
                                            ? "Book a session"
                                            : "Complete profile"}
                                    </span>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {activeAppointments.map((item) => {
                                const badge = parseDateBadge(
                                    item.scheduled_date,
                                );
                                const isVirtual = item.channel === "virtual";

                                return (
                                    <div
                                        key={item.id}
                                        className="rounded-2xl border border-[#DCE6EE] bg-white p-4 sm:p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)] transition hover:border-[#BFD3E2]"
                                    >
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="flex items-center gap-3.5 min-w-0">
                                                {/* Familiar Calendar Date Tile */}
                                                {badge ? (
                                                    <div className="w-13 shrink-0 overflow-hidden rounded-xl border border-[#CFE0EE] bg-white text-center">
                                                        <div className="bg-[#245D89] py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                                                            {badge.month}
                                                        </div>
                                                        <div className="py-1">
                                                            <span className="block text-lg font-bold leading-none text-[#172B3A]">
                                                                {badge.day}
                                                            </span>
                                                            <span className="mt-0.5 block text-[9px] font-semibold text-[#5C7283]">
                                                                {badge.weekday}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="grid h-13 w-13 shrink-0 place-items-center rounded-xl border border-dashed border-[#CFE0EE] bg-[#EAF2F8]/60 text-[#245D89]">
                                                        <Clock className="h-5 w-5" />
                                                    </div>
                                                )}

                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-sm font-bold text-[#172B3A]">
                                                            {item.scheduled_time
                                                                ? formatSessionTime(
                                                                      item.scheduled_time,
                                                                  )
                                                                : "Time pending"}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F6F9] px-2.5 py-0.5 text-[11px] font-medium text-[#5C7283]">
                                                            {isVirtual ? (
                                                                <Video className="h-3 w-3 text-[#245D89]" />
                                                            ) : (
                                                                <MapPin className="h-3 w-3 text-[#245D89]" />
                                                            )}
                                                            <span>
                                                                {isVirtual
                                                                    ? "Online"
                                                                    : "In-Person"}
                                                            </span>
                                                        </span>
                                                    </div>

                                                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5C7283] truncate">
                                                        <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#3B7A57]" />
                                                        <span className="truncate">
                                                            {item.counselor_name ||
                                                                "Matching a counselor..."}
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                                <EmotionalCheckInBadge
                                                    checkIn={
                                                        item.emotional_checkin
                                                    }
                                                />
                                                <StatusBadge
                                                    status={item.status}
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-3 border-t border-slate-100">
                                            <AppointmentProgress
                                                status={item.status}
                                                compact
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </Office>
    );
}
