import { Link, useForm } from "@inertiajs/react";
import { useState } from "react";
import { Button, Errors, Field, StatusBadge } from "@/Components/Office";
import {
    AppointmentProgress,
    EmotionalCheckInBadge,
} from "@/Components/AppointmentProgress";
import { parseDateBadge, formatSessionTime } from "@/Support/guidanceConstants";
import {
    Calendar,
    Clock,
    FileText,
    Download,
    CheckCircle2,
    CalendarClock,
    MapPin,
    Video,
    AlertCircle,
    ChevronDown,
    ChevronUp,
    User,
    HeartPulse,
    ClipboardList,
    Flame,
} from "lucide-react";

export default function CounselorAppointmentCard({ item }) {
    const [isRescheduling, setIsRescheduling] = useState(false);
    const [isRequestingReassignment, setIsRequestingReassignment] =
        useState(false);
    const [showStudentReview, setShowStudentReview] = useState(
        item.priority === "urgent" &&
            [
                "assigned_pending_counselor",
                "assigned",
                "assigned_pending_accept",
            ].includes(item.status),
    );
    const form = useForm({
        counselor_id: "",
        scheduled_date: item.scheduled_date || "",
        scheduled_time: item.scheduled_time || "",
        note: "",
    });

    const perform = (action) => {
        form.transform((data) => {
            const payload = { action, version: item.version };
            if (action === "reschedule") {
                payload.scheduled_date = data.scheduled_date;
                payload.scheduled_time = data.scheduled_time;
            } else if (action === "request_reassignment") {
                payload.note = data.note;
            }
            return payload;
        });
        form.patch(route("appointments.update", item.id, false), {
            preserveScroll: true,
            onSuccess: () => {
                setIsRequestingReassignment(false);
                setIsRescheduling(false);
                form.clearErrors();
            },
        });
    };

    const closed = ["completed", "cancelled"].includes(item.status);
    const isAssignedPending =
        item.status === "assigned_pending_counselor" ||
        item.status === "assigned" ||
        item.status === "assigned_pending_accept" ||
        item.status === "rescheduled";
    const isAccepted = ["accepted", "confirmed"].includes(item.status);
    const dateInfo = parseDateBadge(item.scheduled_date);
    const formattedTime = formatSessionTime(item.scheduled_time);

    const collegeCode = item.student?.college
        ? typeof item.student.college === "string"
            ? item.student.college
            : item.student.college.code
        : null;

    const isUrgentPriority = item.priority === "urgent";
    const isElevatedPriority = item.priority === "elevated";
    const checkIn = item.emotional_checkin;
    const questionnaire = item.initial_visit_questionnaire;
    const reviewProfile = item.student?.review_profile;

    return (
        <div
            className={`rounded-2xl border bg-white p-5 shadow-xs transition-all hover:shadow-md ${
                isUrgentPriority && !closed
                    ? "border-rose-300 ring-1 ring-rose-100 hover:border-rose-400"
                    : isElevatedPriority && !closed
                      ? "border-amber-200 hover:border-amber-300"
                      : "border-sky-100 hover:border-sky-200"
            }`}
        >
            <Errors errors={form.errors} />

            {/* Priority Banner when Student Flagged Urgent / Elevated */}
            {(isUrgentPriority || isElevatedPriority) && !closed && (
                <div
                    className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
                        isUrgentPriority
                            ? "border-rose-200 bg-rose-50/80 text-rose-950"
                            : "border-amber-200 bg-amber-50/70 text-amber-950"
                    }`}
                >
                    <div className="flex items-center gap-2 font-semibold">
                        <Flame
                            className={`h-4 w-4 shrink-0 ${
                                isUrgentPriority
                                    ? "text-rose-600"
                                    : "text-amber-600"
                            }`}
                        />
                        <span>
                            {isUrgentPriority
                                ? "High Priority Student Check-In — Consider prioritizing this session"
                                : "Elevated Priority Check-In — Prompt review recommended"}
                        </span>
                    </div>
                    {checkIn?.urgency_label && (
                        <span className="text-[11px] font-bold opacity-85">
                            Requested: {checkIn.urgency_label}
                        </span>
                    )}
                </div>
            )}

            {/* Top Bar: Date Badge + Student Info + Status */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-sky-100/70">
                <div className="flex items-center gap-4">
                    {/* Mini Calendar Date Badge */}
                    {dateInfo ? (
                        <div className="w-14 rounded-xl border border-sky-200/80 bg-white shadow-xs text-center overflow-hidden shrink-0">
                            <div className="bg-sky-600 px-1 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                                {dateInfo.month}
                            </div>
                            <div className="py-0.5">
                                <span className="block text-xl font-black text-slate-900 leading-tight">
                                    {dateInfo.day}
                                </span>
                                <span className="block text-[9px] font-bold text-sky-700 tracking-wider">
                                    {dateInfo.weekday}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="w-14 h-14 rounded-xl border border-dashed border-sky-200 bg-sky-50/60 flex flex-col items-center justify-center text-center shrink-0">
                            <CalendarClock className="w-5 h-5 text-sky-500 mb-0.5" />
                            <span className="text-[9px] font-bold text-sky-700 uppercase tracking-tight">
                                Pending
                            </span>
                        </div>
                    )}

                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                                <span>
                                    {item.student?.full_name ||
                                        "Unknown Student"}
                                </span>
                                {item.student?.school_id_number && (
                                    <span className="text-xs font-normal text-slate-400">
                                        ({item.student.school_id_number})
                                    </span>
                                )}
                            </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                                <Clock className="w-3.5 h-3.5 text-sky-600" />
                                <span>
                                    {formattedTime
                                        ? `${formattedTime} PST`
                                        : "Date/Time to be scheduled"}
                                </span>
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="capitalize font-medium text-slate-700">
                                {item.type
                                    ? item.type.replaceAll("_", " ")
                                    : "Counseling Session"}
                            </span>
                            {collegeCode && (
                                <>
                                    <span className="text-slate-300">•</span>
                                    <span className="font-medium text-slate-700 bg-sky-50 border border-sky-100 px-2 py-0.5 rounded-md text-[11px]">
                                        College: {collegeCode}
                                        {item.student?.year_level
                                            ? ` · Year ${item.student.year_level}`
                                            : ""}
                                    </span>
                                </>
                            )}
                            <span className="text-slate-300">•</span>
                            <span className="inline-flex items-center gap-1 text-slate-500">
                                {item.channel === "virtual" ? (
                                    <Video className="w-3.5 h-3.5 text-sky-600" />
                                ) : (
                                    <MapPin className="w-3.5 h-3.5 text-sky-600" />
                                )}
                                <span>
                                    {item.channel === "virtual"
                                        ? "Virtual (Online)"
                                        : "Face-to-Face (Guidance Office)"}
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                    <EmotionalCheckInBadge checkIn={checkIn} />
                    <StatusBadge status={item.status} />
                </div>
            </div>

            {/* 4-Stage Handshake Progress */}
            <div className="pt-2">
                <AppointmentProgress status={item.status} compact />
            </div>

            {/* Expandable Student Info, Emotional Check-In & Questionnaire Review */}
            {(questionnaire || reviewProfile || checkIn) && (
                <div className="pt-2">
                    <button
                        type="button"
                        onClick={() =>
                            setShowStudentReview((prev) => !prev)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900 transition"
                    >
                        <ClipboardList className="w-3.5 h-3.5" />
                        <span>
                            {showStudentReview
                                ? "Hide Student Intake & Check-In Summary"
                                : "Review Student Info, Feeling & Visit Reason"}
                        </span>
                        {showStudentReview ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                        )}
                    </button>

                    {showStudentReview && (
                        <div className="mt-3 rounded-xl border border-sky-100 bg-slate-50/70 p-4 space-y-3 text-xs">
                            {checkIn && (
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
                                    <span className="font-bold text-slate-700">
                                        Student Emotional Check-In:
                                    </span>
                                    <EmotionalCheckInBadge
                                        checkIn={checkIn}
                                        showUrgency
                                    />
                                </div>
                            )}

                            {questionnaire && (
                                <div className="grid gap-3 md:grid-cols-2">
                                    <div className="md:col-span-2">
                                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Reason for Visit
                                        </span>
                                        <p className="mt-0.5 text-slate-800 leading-relaxed font-medium">
                                            {questionnaire.reason ||
                                                "Not specified"}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Session Expectations
                                        </span>
                                        <p className="mt-0.5 text-slate-700">
                                            {questionnaire.expectations ||
                                                "Not specified"}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Sleep &amp; Prior Consultation
                                        </span>
                                        <p className="mt-0.5 text-slate-700">
                                            Sleep:{" "}
                                            <strong>
                                                {questionnaire.average_sleep ||
                                                    "N/A"}
                                            </strong>{" "}
                                            · Prior consultation:{" "}
                                            <strong>
                                                {questionnaire.prior_consultation
                                                    ? `Yes${questionnaire.prior_consultation_details ? ` (${questionnaire.prior_consultation_details})` : ""}`
                                                    : "No"}
                                            </strong>
                                        </p>
                                    </div>
                                    {questionnaire.additional_comments && (
                                        <div className="md:col-span-2">
                                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                Additional Notes
                                            </span>
                                            <p className="mt-0.5 text-slate-700">
                                                {
                                                    questionnaire.additional_comments
                                                }
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="pt-2.5 border-t border-slate-200/80 grid gap-3 sm:grid-cols-2">
                                <div>
                                    <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        <User className="h-3 w-3" />
                                        Student Profile &amp; Emergency Contact
                                    </span>
                                    <p className="mt-1 text-slate-700">
                                        {reviewProfile?.program
                                            ? `${reviewProfile.program} · `
                                            : ""}
                                        Phone:{" "}
                                        <strong>
                                            {item.student?.phone_number || "—"}
                                        </strong>
                                    </p>
                                    {item.student?.emergency_contact?.name && (
                                        <p className="mt-0.5 text-slate-600">
                                            Emergency:{" "}
                                            {
                                                item.student.emergency_contact
                                                    .name
                                            }{" "}
                                            (
                                            {item.student.emergency_contact
                                                .phone || "—"}
                                            )
                                        </p>
                                    )}
                                </div>
                                {reviewProfile && (
                                    <div>
                                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            <HeartPulse className="h-3 w-3" />
                                            Medical Highlights
                                        </span>
                                        <p className="mt-1 text-slate-700">
                                            Conditions:{" "}
                                            <strong>
                                                {reviewProfile
                                                    .medical_conditions
                                                    ?.length > 0
                                                    ? reviewProfile.medical_conditions.join(
                                                          ", ",
                                                      )
                                                    : "None disclosed"}
                                            </strong>
                                        </p>
                                        {reviewProfile.on_prescription_meds && (
                                            <p className="mt-0.5 text-amber-800 font-medium">
                                                Prescription meds:{" "}
                                                {reviewProfile.current_meds_specify ||
                                                    "Yes"}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Middle Section: Confirmation Status & Onboarding Notes */}
            <div className="py-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center gap-3">
                    {item.student_accepted_at ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-lg font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>
                                Student Accepted: {item.student_accepted_at}
                            </span>
                        </span>
                    ) : item.status === "counselor_accepted_pending_student" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-lg">
                            <CalendarClock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Awaiting student confirmation</span>
                        </span>
                    ) : isAssignedPending ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-sky-800 bg-sky-50 border border-sky-200/80 px-2.5 py-1 rounded-lg">
                            <CalendarClock className="w-3.5 h-3.5 text-sky-600" />
                            <span>Awaiting counselor acceptance</span>
                        </span>
                    ) : null}

                    {item.counselor_accepted_at && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-lg font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>
                                Counselor Confirmed:{" "}
                                {item.counselor_accepted_at}
                            </span>
                        </span>
                    )}
                </div>

                {item.onboarding_note && (
                    <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-3 text-xs text-sky-950">
                        <span className="font-bold block text-[10px] uppercase tracking-wider text-sky-800 mb-0.5">
                            Counselor Onboarding Note:
                        </span>
                        <p className="text-slate-800 leading-relaxed">
                            {item.onboarding_note}
                        </p>
                    </div>
                )}
            </div>

            {/* Actions Bar */}
            <div className="border-t border-sky-100/80 pt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    {/* Accept request action */}
                    {isAssignedPending && (
                        <Button
                            disabled={form.processing}
                            onClick={() =>
                                perform(
                                    item.status === "assigned_pending_counselor"
                                        ? "counselor_accept"
                                        : "accept",
                                )
                            }
                        >
                            {item.status === "assigned_pending_counselor"
                                ? "Accept Assignment"
                                : "Accept request"}
                        </Button>
                    )}
                    {item.status === "assigned_pending_counselor" && (
                        <Button
                            secondary
                            disabled={form.processing}
                            onClick={() => {
                                form.setData("note", "");
                                form.clearErrors();
                                setIsRequestingReassignment(
                                    !isRequestingReassignment,
                                );
                            }}
                        >
                            Request Reassignment
                        </Button>
                    )}

                    {/* Complete session action */}
                    {isAccepted && (
                        <Button
                            disabled={form.processing}
                            onClick={() => perform("complete")}
                        >
                            Complete session
                        </Button>
                    )}

                    {item.case_id ? (
                        <Link
                            className="rounded-lg border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-50 transition shadow-xs inline-flex items-center gap-1.5"
                            href={route("counselor.cases.show", item.case_id)}
                        >
                            <FileText className="w-4 h-4 text-sky-600" />
                            <span>View case</span>
                        </Link>
                    ) : (
                        <>
                            <Link
                                className="rounded-lg border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-50 transition shadow-xs inline-flex items-center gap-1.5"
                                href={route("notes.show", item.id)}
                            >
                                <FileText className="w-4 h-4 text-sky-600" />
                                <span>View intake & notes</span>
                            </Link>
                            <a
                                className="rounded-lg border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-50 inline-flex items-center gap-1.5 transition shadow-xs"
                                href={route("appointments.pdf", item.id)}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Download className="w-4 h-4 text-sky-600" />
                                <span>Intake PDF</span>
                            </a>
                        </>
                    )}
                </div>

                {/* Secondary Actions (Reschedule toggle & Cancel) */}
                <div className="flex items-center gap-2">
                    {!closed && (
                        <button
                            type="button"
                            onClick={() => setIsRescheduling(!isRescheduling)}
                            className="text-xs font-semibold text-sky-700 hover:text-sky-900 transition px-2 py-1"
                        >
                            {isRescheduling ? "Close Reschedule" : "Reschedule"}
                        </button>
                    )}

                    {!closed && (
                        <Button
                            secondary
                            disabled={form.processing}
                            onClick={() => {
                                if (window.confirm("Cancel this appointment?"))
                                    perform("cancel");
                            }}
                        >
                            Cancel
                        </Button>
                    )}
                </div>
            </div>

            {/* Inline Reschedule Sub-form */}
            {isRescheduling && !closed && (
                <form
                    className="mt-4 p-4 bg-sky-50/60 rounded-xl border border-sky-200 flex flex-wrap items-end gap-3 text-xs"
                    onSubmit={(e) => {
                        e.preventDefault();
                        perform("reschedule");
                    }}
                >
                    <Field
                        label="New date"
                        type="date"
                        form={form}
                        name="scheduled_date"
                        required
                    />
                    <Field
                        label="New time"
                        type="time"
                        step="1800"
                        form={form}
                        name="scheduled_time"
                        required
                    />
                    <Button secondary disabled={form.processing}>
                        Save new schedule
                    </Button>
                </form>
            )}
            {isRequestingReassignment &&
                item.status === "assigned_pending_counselor" && (
                    <form
                        className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            perform("request_reassignment");
                        }}
                    >
                        <Field
                            label="Reason for reassignment"
                            type="textarea"
                            rows="3"
                            form={form}
                            name="note"
                            required
                            maxLength={1000}
                        />
                        <Errors errors={form.errors} />
                        <div className="flex gap-2">
                            <Button
                                secondary
                                type="button"
                                disabled={form.processing}
                                onClick={() => {
                                    form.clearErrors();
                                    setIsRequestingReassignment(false);
                                }}
                            >
                                Cancel
                            </Button>
                            <Button disabled={form.processing}>
                                Submit Request
                            </Button>
                        </div>
                    </form>
                )}
        </div>
    );
}
