import { useState } from "react";
import { Card, Button } from "@/Components/Office";
import {
    AVERAGE_SLEEP_OPTIONS,
    EMOTIONAL_CHECKIN_OPTIONS,
    URGENCY_PREFERENCE_OPTIONS,
    TIME_SLOTS,
    formatSessionTime,
} from "@/Support/guidanceConstants";
import {
    Smile,
    Meh,
    Frown,
    AlertCircle,
    MapPin,
    Video,
    Calendar,
    Clock,
    PhoneCall,
} from "lucide-react";

const MOOD_ICONS = {
    positive: Smile,
    neutral: Meh,
    struggling: Frown,
    distressed: AlertCircle,
};

const MOOD_SHORT = {
    positive: { title: "Doing okay", hint: "Routine check-in or guidance" },
    neutral: { title: "Neutral", hint: "Something on my mind" },
    struggling: { title: "Struggling", hint: "Stressed or feeling heavy" },
    distressed: { title: "Need urgent help", hint: "Overwhelmed right now" },
};

const MOOD_STYLES = {
    emerald: {
        active: "border-[#3B7A57] bg-[#EBF4EE] ring-2 ring-[#3B7A57]/20",
        icon: "bg-[#EBF4EE] text-[#3B7A57]",
    },
    sky: {
        active: "border-[#245D89] bg-[#EAF2F8] ring-2 ring-[#245D89]/20",
        icon: "bg-[#EAF2F8] text-[#245D89]",
    },
    amber: {
        active: "border-amber-500 bg-amber-50 ring-2 ring-amber-200",
        icon: "bg-amber-100 text-amber-800",
    },
    rose: {
        active: "border-rose-500 bg-rose-50 ring-2 ring-rose-200",
        icon: "bg-rose-100 text-rose-700",
    },
};

export default function WizardStep2Questionnaire({
    appointmentForm,
    onBack,
    onContinue,
}) {
    const [moodError, setMoodError] = useState("");

    const minDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Manila",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());

    const selectedMood = EMOTIONAL_CHECKIN_OPTIONS.find(
        (m) => m.value === appointmentForm.data.emotional_mood,
    );
    const needsUrgencyFollowUp = selectedMood && selectedMood.level >= 3;
    const isDistressed = selectedMood?.value === "distressed";

    const morningSlots = TIME_SLOTS.filter(
        (t) => parseInt(t.split(":")[0], 10) < 12,
    );
    const afternoonSlots = TIME_SLOTS.filter(
        (t) => parseInt(t.split(":")[0], 10) >= 12,
    );

    const handleSelectMood = (option) => {
        setMoodError("");
        appointmentForm.setData({
            ...appointmentForm.data,
            emotional_mood: option.value,
            urgency_preference:
                option.level >= 4
                    ? "asap"
                    : option.level === 3
                      ? appointmentForm.data.urgency_preference || "this_week"
                      : "scheduled_fine",
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!appointmentForm.data.emotional_mood) {
            setMoodError("Please pick how you are feeling today.");
            return;
        }
        onContinue();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* 1. Emotional Check-In (Compact, Warm, Scannable) */}
            <Card title="How are you feeling today?">
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {EMOTIONAL_CHECKIN_OPTIONS.map((option) => {
                        const Icon = MOOD_ICONS[option.value] || Meh;
                        const styles = MOOD_STYLES[option.tone];
                        const copy = MOOD_SHORT[option.value] || {
                            title: option.shortLabel,
                            hint: option.description,
                        };
                        const active =
                            appointmentForm.data.emotional_mood ===
                            option.value;

                        return (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => handleSelectMood(option)}
                                aria-pressed={active}
                                className={`text-left rounded-xl border p-3.5 transition-all flex items-center gap-3 ${
                                    active
                                        ? styles.active
                                        : "border-[#DCE6EE] bg-white hover:border-[#BFD3E2]"
                                }`}
                            >
                                <span
                                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${styles.icon}`}
                                >
                                    <Icon className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <span className="block text-xs font-bold text-[#172B3A]">
                                        {copy.title}
                                    </span>
                                    <span className="block text-[11px] text-[#5C7283] leading-snug mt-0.5">
                                        {copy.hint}
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {moodError && (
                    <p
                        role="alert"
                        className="mt-3 text-xs font-semibold text-rose-700"
                    >
                        {moodError}
                    </p>
                )}

                {needsUrgencyFollowUp && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                        <span className="text-xs font-semibold text-[#172B3A] mr-1">
                            How soon?
                        </span>
                        {URGENCY_PREFERENCE_OPTIONS.map((opt) => {
                            const selected =
                                appointmentForm.data.urgency_preference ===
                                opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                        appointmentForm.setData(
                                            "urgency_preference",
                                            opt.value,
                                        )
                                    }
                                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                        selected
                                            ? "border-[#245D89] bg-[#245D89] text-white"
                                            : "border-[#DCE6EE] bg-white text-[#5C7283] hover:border-[#245D89]/40"
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            );
                        })}
                    </div>
                )}

                {isDistressed && (
                    <div
                        role="note"
                        className="mt-3.5 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-xs text-rose-950 flex items-center gap-2.5"
                    >
                        <PhoneCall className="h-4 w-4 text-rose-600 shrink-0" />
                        <span>
                            <strong>Priority flagged.</strong> Need immediate
                            help right now? Walk into the SWEU Office or call{" "}
                            <strong>1553</strong> (NCMH Crisis Hotline).
                        </span>
                    </div>
                )}
            </Card>

            {/* 2. Mode & Schedule (Calendly-style familiarity) */}
            <Card title="When would you like to meet?">
                <div className="grid gap-5 md:grid-cols-3">
                    <div className="space-y-4">
                        <div>
                            <span className="block text-xs font-semibold text-[#5C7283] mb-1.5">
                                Session mode
                            </span>
                            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F3F6F9] p-1">
                                {[
                                    {
                                        value: "face_to_face",
                                        label: "In-Person",
                                        icon: MapPin,
                                    },
                                    {
                                        value: "virtual",
                                        label: "Online",
                                        icon: Video,
                                    },
                                ].map((mode) => {
                                    const Icon = mode.icon;
                                    const checked =
                                        appointmentForm.data.channel ===
                                        mode.value;
                                    return (
                                        <button
                                            key={mode.value}
                                            type="button"
                                            onClick={() =>
                                                appointmentForm.setData(
                                                    "channel",
                                                    mode.value,
                                                )
                                            }
                                            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                                                checked
                                                    ? "bg-white text-[#172B3A] shadow-xs"
                                                    : "text-[#5C7283] hover:text-[#172B3A]"
                                            }`}
                                        >
                                            <Icon className="h-3.5 w-3.5 text-[#245D89]" />
                                            <span>{mode.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="preferred-date"
                                className="flex items-center gap-1.5 text-xs font-semibold text-[#5C7283] mb-1.5"
                            >
                                <Calendar className="h-3.5 w-3.5 text-[#245D89]" />
                                <span>Date</span>
                            </label>
                            <input
                                id="preferred-date"
                                type="date"
                                required
                                min={minDate}
                                value={appointmentForm.data.scheduled_date}
                                onChange={(e) =>
                                    appointmentForm.setData(
                                        "scheduled_date",
                                        e.target.value,
                                    )
                                }
                                className="w-full rounded-xl border-[#DCE6EE] text-sm px-3 py-2.5 text-[#172B3A] focus:ring-2 focus:ring-[#245D89]/25 focus:border-[#245D89]"
                            />
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5C7283]">
                                <Clock className="h-3.5 w-3.5 text-[#245D89]" />
                                <span>Preferred time (PST)</span>
                            </span>
                            {appointmentForm.data.scheduled_time && (
                                <span className="rounded-full bg-[#EAF2F8] px-2.5 py-0.5 text-[11px] font-bold text-[#245D89]">
                                    {formatSessionTime(
                                        appointmentForm.data.scheduled_time,
                                    )}
                                </span>
                            )}
                        </div>

                        <div className="space-y-2.5">
                            <div>
                                <span className="block text-[11px] font-medium text-[#5C7283] mb-1.5">
                                    Morning
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {morningSlots.map((slot) => {
                                        const active =
                                            appointmentForm.data
                                                .scheduled_time === slot;
                                        return (
                                            <button
                                                key={slot}
                                                type="button"
                                                onClick={() =>
                                                    appointmentForm.setData(
                                                        "scheduled_time",
                                                        slot,
                                                    )
                                                }
                                                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                                                    active
                                                        ? "border-[#245D89] bg-[#245D89] text-white"
                                                        : "border-[#DCE6EE] bg-white text-[#172B3A] hover:border-[#245D89]/40 hover:bg-[#EAF2F8]/60"
                                                }`}
                                            >
                                                {formatSessionTime(slot)}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div>
                                <span className="block text-[11px] font-medium text-[#5C7283] mb-1.5">
                                    Afternoon
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {afternoonSlots.map((slot) => {
                                        const active =
                                            appointmentForm.data
                                                .scheduled_time === slot;
                                        return (
                                            <button
                                                key={slot}
                                                type="button"
                                                onClick={() =>
                                                    appointmentForm.setData(
                                                        "scheduled_time",
                                                        slot,
                                                    )
                                                }
                                                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                                                    active
                                                        ? "border-[#245D89] bg-[#245D89] text-white"
                                                        : "border-[#DCE6EE] bg-white text-[#172B3A] hover:border-[#245D89]/40 hover:bg-[#EAF2F8]/60"
                                                }`}
                                            >
                                                {formatSessionTime(slot)}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                        <input
                            id="preferred-time"
                            type="hidden"
                            required
                            value={appointmentForm.data.scheduled_time}
                        />
                    </div>
                </div>
            </Card>

            {Object.values(appointmentForm.errors).map((error, index) => (
                <p
                    key={index}
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
                >
                    {error}
                </p>
            ))}

            {/* 3. Visit Questionnaire */}
            <Card title="About your visit">
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                            What brings you in? *
                        </label>
                        <textarea
                            required
                            rows={3}
                            value={appointmentForm.data.reason}
                            onChange={(e) =>
                                appointmentForm.setData(
                                    "reason",
                                    e.target.value,
                                )
                            }
                            className="w-full rounded-xl border-[#DCE6EE] text-sm px-3 py-2 text-[#172B3A] focus:ring-2 focus:ring-[#245D89]/25 focus:border-[#245D89]"
                            placeholder="Academic, personal, emotional, or career concerns..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                            What do you hope to get from this session? *
                        </label>
                        <textarea
                            required
                            rows={2}
                            value={appointmentForm.data.expectations}
                            onChange={(e) =>
                                appointmentForm.setData(
                                    "expectations",
                                    e.target.value,
                                )
                            }
                            className="w-full rounded-xl border-[#DCE6EE] text-sm px-3 py-2 text-[#172B3A] focus:ring-2 focus:ring-[#245D89]/25 focus:border-[#245D89]"
                            placeholder="Advice, someone to listen, coping strategies..."
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                                Average sleep per night *
                            </label>
                            <select
                                required
                                value={appointmentForm.data.average_sleep}
                                onChange={(e) =>
                                    appointmentForm.setData(
                                        "average_sleep",
                                        e.target.value,
                                    )
                                }
                                className="w-full rounded-xl border-[#DCE6EE] text-sm px-3 py-2 text-[#172B3A] focus:ring-2 focus:ring-[#245D89]/25 focus:border-[#245D89]"
                            >
                                {AVERAGE_SLEEP_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                        {opt}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                                Prior counseling or consultation? *
                            </label>
                            <div className="flex gap-3 mt-2">
                                {[
                                    [false, "No"],
                                    [true, "Yes"],
                                ].map(([val, label]) => (
                                    <label
                                        key={label}
                                        className={`flex-1 flex items-center justify-center gap-2 rounded-xl border py-2 text-xs font-semibold cursor-pointer transition ${
                                            appointmentForm.data
                                                .prior_consultation === val
                                                ? "border-[#245D89] bg-[#EAF2F8] text-[#245D89]"
                                                : "border-[#DCE6EE] bg-white text-[#5C7283]"
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="prior_consultation"
                                            checked={
                                                appointmentForm.data
                                                    .prior_consultation === val
                                            }
                                            onChange={() =>
                                                appointmentForm.setData(
                                                    "prior_consultation",
                                                    val,
                                                )
                                            }
                                            className="sr-only"
                                        />
                                        <span>{label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {appointmentForm.data.prior_consultation && (
                        <div>
                            <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                                Brief details of past consultation *
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Past counselor, clinic, or experience..."
                                value={
                                    appointmentForm.data
                                        .prior_consultation_details
                                }
                                onChange={(e) =>
                                    appointmentForm.setData(
                                        "prior_consultation_details",
                                        e.target.value,
                                    )
                                }
                                className="w-full rounded-xl border-[#DCE6EE] text-sm px-3 py-2 text-[#172B3A] focus:ring-2 focus:ring-[#245D89]/25 focus:border-[#245D89]"
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-[#172B3A] mb-1">
                            Anything else?{" "}
                            <span className="font-normal text-[#5C7283]">
                                (Optional)
                            </span>
                        </label>
                        <textarea
                            rows={2}
                            value={appointmentForm.data.additional_comments}
                            onChange={(e) =>
                                appointmentForm.setData(
                                    "additional_comments",
                                    e.target.value,
                                )
                            }
                            className="w-full rounded-xl border-[#DCE6EE] text-sm px-3 py-2 text-[#172B3A] focus:ring-2 focus:ring-[#245D89]/25 focus:border-[#245D89]"
                            placeholder="Accommodations or extra notes..."
                        />
                    </div>
                </div>
            </Card>

            <div className="flex justify-between items-center pt-2">
                <Button secondary type="button" onClick={onBack}>
                    &larr; Back
                </Button>
                <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#245D89] hover:bg-[#1C4A6E] text-white px-6 py-3 text-sm font-semibold shadow-sm transition active:scale-[0.99]"
                >
                    <span>Next: Sign</span>
                    <span aria-hidden="true">&rarr;</span>
                </button>
            </div>
        </form>
    );
}
