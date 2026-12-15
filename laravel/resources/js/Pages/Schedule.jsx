import { router, useForm } from "@inertiajs/react";
import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    Plus,
    Trash2,
    BookOpen,
    CalendarOff,
    SlidersHorizontal,
    Save,
    Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import Office, { Button, Card, Errors } from "@/Components/Office";

const DAY_NAMES = [
    { value: 1, label: "Monday" },
    { value: 2, label: "Tuesday" },
    { value: 3, label: "Wednesday" },
    { value: 4, label: "Thursday" },
    { value: 5, label: "Friday" },
    { value: 6, label: "Saturday" },
    { value: 0, label: "Sunday" },
];

const typeMeta = {
    appointment: {
        label: "Appointments",
        bg: "#EAF2F8",
        border: "#245D89",
        text: "#172B3A",
    },
    meeting: {
        label: "Meetings",
        bg: "#EBF4EE",
        border: "#3B7A57",
        text: "#1D442F",
    },
    workshop: {
        label: "Workshops / Seminars",
        bg: "#FEF3E7",
        border: "#D97706",
        text: "#78350F",
    },
    case_conference: {
        label: "Case Conferences",
        bg: "#F3EDFA",
        border: "#7C3AED",
        text: "#4C1D95",
    },
    other: {
        label: "Other",
        bg: "#F3F6F9",
        border: "#5C7283",
        text: "#172B3A",
    },
};

const dateLabel = (value, options) =>
    new Intl.DateTimeFormat("en-US", options).format(
        new Date(`${value}T12:00:00`),
    );

const timeLabel = (value) =>
    new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(new Date(value));

function MiniCalendar({ miniCalendar, onSelect }) {
    return (
        <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
            <h2 className="text-sm font-bold text-[#172B3A]">
                {miniCalendar.month}
            </h2>
            <div className="mt-4 grid grid-cols-7 gap-y-2 text-center text-[10px] text-[#5C7283]">
                {["S", "M", "T", "W", "T", "F", "S"].map((item, index) => (
                    <span key={`${item}-${index}`} className="font-semibold">
                        {item}
                    </span>
                ))}
                {miniCalendar.days.map((item) =>
                    !item.inMonth ? (
                        <span key={item.date} className="h-8 w-8" />
                    ) : (
                        <button
                            key={item.date}
                            type="button"
                            onClick={() => onSelect(item.date)}
                            aria-label={`${dateLabel(item.date, {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                            })}${
                                item.activityCount
                                    ? `, ${item.activityCount} activit${item.activityCount === 1 ? "y" : "ies"}`
                                    : ""
                            }`}
                            className={`relative mx-auto grid h-8 w-8 place-items-center rounded-full text-xs transition font-medium ${
                                item.selected
                                    ? "bg-[#245D89] font-bold text-white shadow-xs ring-2 ring-[#245D89]/25 ring-offset-1"
                                    : item.isFull
                                      ? "bg-rose-600 font-semibold text-white"
                                      : item.activityCount > 0
                                        ? "bg-[#EAF2F8] font-bold text-[#245D89]"
                                        : "text-[#172B3A] hover:bg-[#F3F6F9]"
                            }`}
                        >
                            {item.day}
                        </button>
                    ),
                )}
            </div>
            <div className="mt-4 flex items-center gap-4 text-[10px] text-[#5C7283]">
                <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#245D89]" />
                    Selected
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#9BC1DC]" />
                    Has activities
                </span>
            </div>
        </section>
    );
}

function Filters({ types, onChange }) {
    const allTypes = Object.keys(typeMeta);
    return (
        <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#172B3A]">Filters</h2>
                <button
                    type="button"
                    onClick={() => onChange(allTypes)}
                    className="text-xs font-semibold text-[#245D89] hover:text-[#1C4A6E] hover:underline"
                >
                    Reset
                </button>
            </div>
            <div className="mt-4 space-y-2.5">
                {Object.entries(typeMeta).map(([type, meta]) => {
                    const isChecked = types.includes(type);
                    return (
                        <label
                            key={type}
                            className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#172B3A]"
                        >
                            <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() =>
                                    onChange(
                                        isChecked
                                            ? types.filter(
                                                  (item) => item !== type,
                                              )
                                            : [...types, type],
                                    )
                                }
                                className="h-4 w-4 rounded border-[#CFE0EE] text-[#245D89] focus:ring-[#245D89]"
                            />
                            <span>{meta.label}</span>
                        </label>
                    );
                })}
            </div>
        </section>
    );
}

function DayView({ events }) {
    if (!events.length) {
        return (
            <div className="py-16 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#EAF2F8] text-[#245D89]">
                    <Calendar className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#172B3A]">
                    No activities scheduled
                </p>
                <p className="mt-1 text-xs text-[#5C7283]">
                    Your sessions and events for this day will appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3.5">
            {events.map((event) => {
                const meta = typeMeta[event.type] || typeMeta.other;
                const timeString = `${timeLabel(event.start)} – ${timeLabel(event.end)}`;
                return (
                    <div
                        key={event.id}
                        className="grid gap-2 sm:grid-cols-[140px_minmax(0,1fr)] sm:items-center"
                    >
                        <span className="text-xs font-semibold text-[#5C7283] sm:text-right sm:pr-3">
                            {timeString}
                        </span>
                        <div
                            className="rounded-xl px-4 py-3.5 shadow-xs transition hover:shadow-sm"
                            style={{
                                backgroundColor: meta.bg,
                                borderLeft: `4px solid ${meta.border}`,
                            }}
                        >
                            <p
                                className="text-[11px] font-bold uppercase tracking-wide"
                                style={{ color: meta.border }}
                            >
                                {timeString}
                            </p>
                            <p className="mt-0.5 text-sm font-bold text-[#172B3A]">
                                {event.title}
                            </p>
                            {event.location && (
                                <p className="mt-0.5 text-xs text-[#5C7283]">
                                    {event.location}
                                </p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function WeekView({ groups }) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {groups.map((group) => (
                <div
                    key={group.label}
                    className="flex flex-col rounded-xl border border-[#DCE6EE] bg-[#F8FBFD]"
                >
                    <div className="border-b border-[#DCE6EE] bg-[#F3F6F9] px-3 py-2.5 text-center rounded-t-xl">
                        <h3 className="text-xs font-bold text-[#172B3A]">
                            {group.label}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#5C7283]">
                            {group.date
                                ? dateLabel(group.date, {
                                      month: "short",
                                      day: "numeric",
                                  })
                                : ""}
                        </p>
                    </div>
                    <div className="flex-1 p-2.5 space-y-2 min-h-[150px]">
                        {group.events && group.events.length > 0 ? (
                            group.events.map((event) => {
                                const meta =
                                    typeMeta[event.type] || typeMeta.other;
                                return (
                                    <div
                                        key={event.id}
                                        className="rounded-lg px-3 py-2 text-xs font-semibold leading-snug shadow-xs"
                                        style={{
                                            backgroundColor: meta.bg,
                                            borderLeft: `3px solid ${meta.border}`,
                                            color: meta.text,
                                        }}
                                    >
                                        {event.title}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="flex h-full items-center justify-center py-8">
                                <p className="text-center text-[11px] text-slate-400">
                                    No activities
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

function MonthView({ groups }) {
    return (
        <div className="space-y-3.5">
            {groups.map((group) => (
                <div
                    key={group.label}
                    className="rounded-xl border border-[#DCE6EE] bg-[#F8FBFD] p-4"
                >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE6EE] pb-2">
                        <div className="flex items-center gap-2.5">
                            <span className="rounded-lg bg-[#245D89] px-2.5 py-1 text-xs font-bold text-white">
                                {group.label}
                            </span>
                            {group.range && (
                                <span className="text-xs font-medium text-[#5C7283]">
                                    {group.range}
                                </span>
                            )}
                        </div>
                        <span className="text-xs font-semibold text-[#5C7283]">
                            {group.events?.length || 0}{" "}
                            {group.events?.length === 1
                                ? "activity"
                                : "activities"}
                        </span>
                    </div>

                    {group.events && group.events.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {group.events.map((event) => {
                                const meta =
                                    typeMeta[event.type] || typeMeta.other;
                                return (
                                    <div
                                        key={event.id}
                                        className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold shadow-xs"
                                        style={{
                                            backgroundColor: meta.bg,
                                            borderLeft: `3px solid ${meta.border}`,
                                            color: meta.text,
                                        }}
                                    >
                                        {event.title}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="py-1 text-xs text-slate-400">
                            No activities scheduled
                        </p>
                    )}
                </div>
            ))}
        </div>
    );
}

function ScheduleSettings({ initialSchedule }) {
    const form = useForm({
        availability: initialSchedule?.availability || [],
        classSchedule: initialSchedule?.classSchedule || [],
        leaves: initialSchedule?.leaves || [],
    });

    const addAvailability = () => {
        form.setData("availability", [
            ...form.data.availability,
            { dayOfWeek: 1, startTime: "08:00", endTime: "17:00" },
        ]);
    };

    const applyStandardWeek = () => {
        form.setData(
            "availability",
            [1, 2, 3, 4, 5].map((dayOfWeek) => ({
                dayOfWeek,
                startTime: "08:00",
                endTime: "17:00",
            })),
        );
    };

    const updateAvailability = (index, field, value) => {
        const next = form.data.availability.map((row, idx) =>
            idx === index
                ? {
                      ...row,
                      [field]: field === "dayOfWeek" ? Number(value) : value,
                  }
                : row,
        );
        form.setData("availability", next);
    };

    const removeAvailability = (index) => {
        form.setData(
            "availability",
            form.data.availability.filter((_, idx) => idx !== index),
        );
    };

    const addClassBlock = () => {
        form.setData("classSchedule", [
            ...form.data.classSchedule,
            { dayOfWeek: 1, startTime: "13:00", endTime: "15:00", label: "" },
        ]);
    };

    const updateClassBlock = (index, field, value) => {
        const next = form.data.classSchedule.map((row, idx) =>
            idx === index
                ? {
                      ...row,
                      [field]: field === "dayOfWeek" ? Number(value) : value,
                  }
                : row,
        );
        form.setData("classSchedule", next);
    };

    const removeClassBlock = (index) => {
        form.setData(
            "classSchedule",
            form.data.classSchedule.filter((_, idx) => idx !== index),
        );
    };

    const addLeave = () => {
        const today = new Date().toISOString().slice(0, 10);
        form.setData("leaves", [
            ...form.data.leaves,
            {
                startDateTime: `${today}T08:00`,
                endDateTime: `${today}T17:00`,
                type: "planned",
                reason: "",
            },
        ]);
    };

    const updateLeave = (index, field, value) => {
        const next = form.data.leaves.map((row, idx) =>
            idx === index ? { ...row, [field]: value } : row,
        );
        form.setData("leaves", next);
    };

    const removeLeave = (index) => {
        form.setData(
            "leaves",
            form.data.leaves.filter((_, idx) => idx !== index),
        );
    };

    const handleSave = (e) => {
        e.preventDefault();
        form.put(route("counselor.schedule.update", {}, false), {
            preserveScroll: true,
        });
    };

    return (
        <form onSubmit={handleSave} className="space-y-5 max-w-4xl">
            <Errors errors={form.errors} />

            {/* 1. Weekly Counseling Hours */}
            <Card
                title="Weekly counseling hours"
                description="Staff can only assign student bookings inside these available windows."
            >
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={addAvailability}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE0EE] bg-[#F8FBFD] px-3 py-1.5 text-xs font-semibold text-[#245D89] transition hover:bg-[#EAF2F8]"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add time window</span>
                        </button>
                        <button
                            type="button"
                            onClick={applyStandardWeek}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C5DFCE] bg-[#EBF4EE] px-3 py-1.5 text-xs font-semibold text-[#2E6245] transition hover:bg-[#DDEEE3]"
                        >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Preset: Mon–Fri, 8 AM – 5 PM</span>
                        </button>
                    </div>

                    {form.data.availability.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-[#DCE6EE] bg-[#F8FBFD] px-4 py-5 text-center text-xs text-[#5C7283]">
                            No custom hours configured yet. Click{" "}
                            <strong>Preset: Mon–Fri</strong> or add a window
                            above.
                        </p>
                    ) : (
                        <div className="space-y-2.5">
                            {form.data.availability.map((row, idx) => (
                                <div
                                    key={idx}
                                    className="grid gap-2.5 rounded-xl border border-[#DCE6EE] bg-[#F8FBFD] p-3 sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:items-center"
                                >
                                    <select
                                        value={row.dayOfWeek}
                                        onChange={(e) =>
                                            updateAvailability(
                                                idx,
                                                "dayOfWeek",
                                                e.target.value,
                                            )
                                        }
                                        className="control text-xs"
                                    >
                                        {DAY_NAMES.map((d) => (
                                            <option
                                                key={d.value}
                                                value={d.value}
                                            >
                                                {d.label}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="time"
                                        required
                                        value={row.startTime}
                                        onChange={(e) =>
                                            updateAvailability(
                                                idx,
                                                "startTime",
                                                e.target.value,
                                            )
                                        }
                                        className="control text-xs"
                                    />
                                    <input
                                        type="time"
                                        required
                                        value={row.endTime}
                                        onChange={(e) =>
                                            updateAvailability(
                                                idx,
                                                "endTime",
                                                e.target.value,
                                            )
                                        }
                                        className="control text-xs"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeAvailability(idx)}
                                        aria-label="Remove window"
                                        className="grid h-9 w-9 place-items-center rounded-lg border border-rose-200 bg-white text-rose-600 transition hover:bg-rose-50"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Card>

            {/* 2. Recurring Class Blocks */}
            <Card
                title="Recurring class blocks"
                description="Block off regular teaching or meeting times so students aren't assigned during them."
            >
                <div className="space-y-3">
                    <button
                        type="button"
                        onClick={addClassBlock}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE0EE] bg-[#F8FBFD] px-3 py-1.5 text-xs font-semibold text-[#245D89] transition hover:bg-[#EAF2F8]"
                    >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Add class block</span>
                    </button>

                    {form.data.classSchedule.length === 0 ? (
                        <p className="text-xs text-[#5C7283]">
                            No recurring class blocks set.
                        </p>
                    ) : (
                        <div className="space-y-2.5">
                            {form.data.classSchedule.map((row, idx) => (
                                <div
                                    key={idx}
                                    className="grid gap-2.5 rounded-xl border border-[#DCE6EE] bg-[#F8FBFD] p-3 sm:grid-cols-[1fr_0.9fr_0.9fr_1.4fr_auto] sm:items-center"
                                >
                                    <select
                                        value={row.dayOfWeek}
                                        onChange={(e) =>
                                            updateClassBlock(
                                                idx,
                                                "dayOfWeek",
                                                e.target.value,
                                            )
                                        }
                                        className="control text-xs"
                                    >
                                        {DAY_NAMES.map((d) => (
                                            <option
                                                key={d.value}
                                                value={d.value}
                                            >
                                                {d.label}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="time"
                                        required
                                        value={row.startTime}
                                        onChange={(e) =>
                                            updateClassBlock(
                                                idx,
                                                "startTime",
                                                e.target.value,
                                            )
                                        }
                                        className="control text-xs"
                                    />
                                    <input
                                        type="time"
                                        required
                                        value={row.endTime}
                                        onChange={(e) =>
                                            updateClassBlock(
                                                idx,
                                                "endTime",
                                                e.target.value,
                                            )
                                        }
                                        className="control text-xs"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Class or block label"
                                        value={row.label || ""}
                                        onChange={(e) =>
                                            updateClassBlock(
                                                idx,
                                                "label",
                                                e.target.value,
                                            )
                                        }
                                        className="control text-xs"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeClassBlock(idx)}
                                        aria-label="Remove class block"
                                        className="grid h-9 w-9 place-items-center rounded-lg border border-rose-200 bg-white text-rose-600 transition hover:bg-rose-50"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Card>

            {/* 3. Planned & Official Leave */}
            <Card
                title="Planned & official leave"
                description="Staff see only that you are on leave — private leave reasons are never shown to staff or students."
            >
                <div className="space-y-3">
                    <button
                        type="button"
                        onClick={addLeave}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE0EE] bg-[#F8FBFD] px-3 py-1.5 text-xs font-semibold text-[#245D89] transition hover:bg-[#EAF2F8]"
                    >
                        <CalendarOff className="h-3.5 w-3.5" />
                        <span>Add leave period</span>
                    </button>

                    {form.data.leaves.length === 0 ? (
                        <p className="text-xs text-[#5C7283]">
                            No leave periods scheduled.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {form.data.leaves.map((row, idx) => (
                                <div
                                    key={idx}
                                    className="rounded-xl border border-[#DCE6EE] bg-[#F8FBFD] p-3.5 space-y-2.5"
                                >
                                    <div className="grid gap-2.5 sm:grid-cols-[1fr_1fr_0.8fr_auto] sm:items-center">
                                        <input
                                            type="datetime-local"
                                            required
                                            value={row.startDateTime}
                                            onChange={(e) =>
                                                updateLeave(
                                                    idx,
                                                    "startDateTime",
                                                    e.target.value,
                                                )
                                            }
                                            className="control text-xs"
                                        />
                                        <input
                                            type="datetime-local"
                                            required
                                            value={row.endDateTime}
                                            onChange={(e) =>
                                                updateLeave(
                                                    idx,
                                                    "endDateTime",
                                                    e.target.value,
                                                )
                                            }
                                            className="control text-xs"
                                        />
                                        <select
                                            value={row.type}
                                            onChange={(e) =>
                                                updateLeave(
                                                    idx,
                                                    "type",
                                                    e.target.value,
                                                )
                                            }
                                            className="control text-xs"
                                        >
                                            <option value="planned">
                                                Planned leave
                                            </option>
                                            <option value="official">
                                                Official business
                                            </option>
                                        </select>
                                        <button
                                            type="button"
                                            onClick={() => removeLeave(idx)}
                                            aria-label="Remove leave"
                                            className="grid h-9 w-9 place-items-center rounded-lg border border-rose-200 bg-white text-rose-600 transition hover:bg-rose-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Private reason (required, visible only to you)"
                                        value={row.reason || ""}
                                        onChange={(e) =>
                                            updateLeave(
                                                idx,
                                                "reason",
                                                e.target.value,
                                            )
                                        }
                                        className="control text-xs"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Card>

            <div className="flex justify-end pt-1">
                <Button
                    type="submit"
                    loading={form.processing}
                    className="px-6 py-2.5"
                >
                    <Save className="h-4 w-4" />
                    <span>Save counseling schedule</span>
                </Button>
            </div>
        </form>
    );
}

export default function Schedule({
    view = "day",
    date,
    label,
    filters,
    events = [],
    groups = [],
    miniCalendar,
    counselorSchedule = { availability: [], classSchedule: [], leaves: [] },
}) {
    const [activeSection, setActiveSection] = useState("calendar"); // "calendar" | "settings"
    const [activeTypes, setActiveTypes] = useState(
        filters?.types || Object.keys(typeMeta),
    );
    const enabled = activeTypes.length ? activeTypes : Object.keys(typeMeta);

    const navigate = (nextView, nextDate, nextTypes = enabled) =>
        router.get(
            "/schedule",
            { view: nextView, date: nextDate, types: nextTypes },
            { preserveState: true, preserveScroll: true, replace: true },
        );

    const shiftDate = (amount) => {
        const current = new Date(`${date}T12:00:00`);
        if (view === "day") current.setDate(current.getDate() + amount);
        if (view === "week") current.setDate(current.getDate() + amount * 7);
        if (view === "month") current.setMonth(current.getMonth() + amount);
        navigate(view, current.toISOString().slice(0, 10));
    };

    const setTypes = (next) => {
        setActiveTypes(next);
        navigate(view, date, next);
    };

    const title = useMemo(() => label, [label]);

    return (
        <Office
            title="My Schedule"
            eyebrow={null}
            action={
                <div className="inline-flex rounded-xl border border-[#DCE6EE] bg-white p-1 shadow-xs">
                    <button
                        type="button"
                        onClick={() => setActiveSection("calendar")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                            activeSection === "calendar"
                                ? "bg-[#245D89] text-white shadow-xs"
                                : "text-[#5C7283] hover:text-[#172B3A]"
                        }`}
                    >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Calendar</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveSection("settings")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                            activeSection === "settings"
                                ? "bg-[#245D89] text-white shadow-xs"
                                : "text-[#5C7283] hover:text-[#172B3A]"
                        }`}
                    >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>Set Counseling Schedule</span>
                    </button>
                </div>
            }
        >
            {activeSection === "settings" ? (
                <ScheduleSettings initialSchedule={counselorSchedule} />
            ) : (
                <>
                    {/* Top Navigation & Controls */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        view,
                                        new Date().toISOString().slice(0, 10),
                                    )
                                }
                                className="rounded-xl border border-[#DCE6EE] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B3A] shadow-xs transition hover:bg-[#EAF2F8]"
                            >
                                Today
                            </button>
                            <button
                                type="button"
                                aria-label="Previous period"
                                onClick={() => shiftDate(-1)}
                                className="grid h-9 w-9 place-items-center rounded-xl border border-[#DCE6EE] bg-white text-[#5C7283] shadow-xs transition hover:bg-[#EAF2F8] hover:text-[#172B3A]"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                aria-label="Next period"
                                onClick={() => shiftDate(1)}
                                className="grid h-9 w-9 place-items-center rounded-xl border border-[#DCE6EE] bg-white text-[#5C7283] shadow-xs transition hover:bg-[#EAF2F8] hover:text-[#172B3A]"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                            <strong className="ml-2 text-base font-bold text-[#172B3A] tracking-tight">
                                {title}
                            </strong>
                        </div>

                        <div className="inline-flex rounded-xl border border-[#DCE6EE] bg-white p-1 shadow-xs">
                            {["day", "week", "month"].map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => navigate(item, date)}
                                    className={`rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition ${
                                        view === item
                                            ? "bg-[#245D89] text-white shadow-xs"
                                            : "text-[#5C7283] hover:text-[#172B3A]"
                                    }`}
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Main Schedule 2-Column Layout */}
                    <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
                        <aside className="space-y-4">
                            <MiniCalendar
                                miniCalendar={miniCalendar}
                                onSelect={(nextDate) =>
                                    navigate(view, nextDate)
                                }
                            />
                            <Filters types={activeTypes} onChange={setTypes} />
                        </aside>

                        <section className="rounded-2xl border border-[#DCE6EE] bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(23,43,58,0.04)]">
                            {view === "day" && <DayView events={events} />}
                            {view === "week" && <WeekView groups={groups} />}
                            {view === "month" && <MonthView groups={groups} />}
                        </section>
                    </div>
                </>
            )}
        </Office>
    );
}
