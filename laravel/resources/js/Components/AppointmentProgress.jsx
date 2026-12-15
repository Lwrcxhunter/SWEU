import {
    Smile,
    Meh,
    Frown,
    AlertCircle,
    Check,
    Flame,
    Clock,
} from "lucide-react";

const HANDSHAKE_STEPS = [
    { key: "requested", label: "Requested" },
    { key: "assigned", label: "Assigned" },
    { key: "counselor", label: "Accepted" },
    { key: "confirmed", label: "Confirmed" },
];

function resolveStepIndex(status) {
    switch (status) {
        case "pending":
        case "pending_assignment":
        case "reassignment_requested":
            return 0;
        case "assigned":
        case "assigned_pending_accept":
        case "assigned_pending_counselor":
        case "rescheduled":
            return 1;
        case "counselor_accepted_pending_student":
            return 2;
        case "accepted":
        case "confirmed":
        case "completed":
            return 3;
        default:
            return 0;
    }
}

export function AppointmentProgress({ status, compact = false }) {
    if (["cancelled", "declined_by_student"].includes(status)) {
        return null;
    }

    const currentIdx = resolveStepIndex(status);
    const isCompleted = status === "completed";

    return (
        <div
            aria-label="Appointment progress"
            className={compact ? "pt-2" : "pt-3"}
        >
            <ol className="grid grid-cols-4 gap-2">
                {HANDSHAKE_STEPS.map((step, index) => {
                    const done =
                        isCompleted ||
                        index < currentIdx ||
                        (index === 3 && currentIdx === 3);
                    const active =
                        !isCompleted && index === currentIdx && index < 3;

                    return (
                        <li key={step.key} className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1.5">
                                <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition ${
                                        done
                                            ? "bg-[#3B7A57] text-white"
                                            : active
                                              ? "bg-[#245D89] text-white ring-4 ring-[#EAF2F8]"
                                              : "bg-slate-100 text-slate-400 border border-slate-200"
                                    }`}
                                >
                                    {done ? (
                                        <Check className="h-3 w-3 stroke-[2.5]" />
                                    ) : (
                                        index + 1
                                    )}
                                </span>
                                {index < HANDSHAKE_STEPS.length - 1 && (
                                    <div
                                        className={`h-[2px] flex-1 rounded-full ${
                                            done
                                                ? "bg-[#3B7A57]/70"
                                                : active
                                                  ? "bg-[#245D89]/30"
                                                  : "bg-slate-200"
                                        }`}
                                    />
                                )}
                            </div>
                            <span
                                className={`text-[11px] leading-tight truncate ${
                                    done
                                        ? "font-semibold text-[#2E6245]"
                                        : active
                                          ? "font-semibold text-[#172B3A]"
                                          : "font-medium text-slate-400"
                                }`}
                            >
                                {step.label}
                            </span>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}

/**
 * Non-clinical scheduling priority badge (safe for Staff front-desk view & reports).
 */
export function PriorityBadge({ priority, showNormal = false, className = "" }) {
    if (!priority || (priority === "normal" && !showNormal) || (priority === "routine" && !showNormal)) {
        return null;
    }

    if (priority === "urgent") {
        return (
            <span
                className={`inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 ${className}`}
            >
                <Flame className="h-3 w-3 text-rose-600" />
                Priority Scheduling
            </span>
        );
    }

    if (priority === "elevated") {
        return (
            <span
                className={`inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ${className}`}
            >
                <Clock className="h-3 w-3 text-amber-600" />
                Elevated Priority
            </span>
        );
    }

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ${className}`}
        >
            {priority === "routine" ? "Routine" : "Standard"}
        </span>
    );
}

/**
 * Full Emotional Check-In badge for Student & Counselor views only.
 */
export function EmotionalCheckInBadge({ checkIn, showUrgency = false, className = "" }) {
    if (!checkIn) return null;

    const mood = checkIn.mood;
    const priority = checkIn.priority || "normal";

    // If staff-sanitized payload (no mood string), fall back to non-clinical PriorityBadge
    if (!mood) {
        return <PriorityBadge priority={priority} className={className} />;
    }

    const config = {
        positive: {
            icon: Smile,
            style: "border-emerald-200 bg-emerald-50 text-emerald-800",
            label: checkIn.label || "Doing Okay / Positive",
        },
        neutral: {
            icon: Meh,
            style: "border-sky-200 bg-sky-50 text-sky-800",
            label: checkIn.label || "Neutral / Unsure",
        },
        struggling: {
            icon: Frown,
            style: "border-amber-200 bg-amber-50 text-amber-900",
            label: checkIn.label || "Struggling / Heavy",
        },
        distressed: {
            icon: AlertCircle,
            style: "border-rose-200 bg-rose-50 text-rose-800",
            label: checkIn.label || "Distressed / Need Urgent Support",
        },
    }[mood] || {
        icon: Meh,
        style: "border-slate-200 bg-slate-50 text-slate-700",
        label: checkIn.label || "Check-In Recorded",
    };

    const Icon = config.icon;

    return (
        <span
            className={`inline-flex flex-wrap items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${config.style} ${className}`}
        >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{config.label}</span>
            {showUrgency && checkIn.urgency_label && priority !== "routine" && (
                <span className="opacity-75 font-medium">
                    &middot; {checkIn.urgency_label}
                </span>
            )}
        </span>
    );
}
