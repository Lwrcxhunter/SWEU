import { router } from "@inertiajs/react";
import { ArrowDownRight, ArrowUpRight, CalendarDays, CheckCircle2, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    LabelList,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import Office from "@/Components/Office";

const chartColors = ["#245D89", "#4B86B4", "#7BAFD4", "#D97706", "#64748B"];
const pretty = (value) => value.replaceAll("_", " ");

function TooltipCard({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-xl border border-[#DCE6EE] bg-white px-3 py-2 text-xs text-[#172B3A] shadow-lg">
            {label && <p className="font-semibold text-[#172B3A]">{label}</p>}
            {payload.map((item) => (
                <p key={item.dataKey} className="mt-1 text-[#5C7283]">
                    {item.name || item.dataKey}: <strong className="text-[#245D89]">{item.value}</strong>
                </p>
            ))}
        </div>
    );
}

function Card({ title, children, className = "" }) {
    return (
        <section className={`rounded-2xl border border-[#DCE6EE] bg-white p-5 shadow-[0_6px_24px_rgba(23,43,58,0.04)] transition duration-200 hover:border-[#CFE0EE] hover:shadow-[0_10px_28px_rgba(23,43,58,0.07)] ${className}`}>
            <h2 className="text-sm font-semibold text-[#172B3A]">{title}</h2>
            <div className="mt-5">{children}</div>
        </section>
    );
}

function ChangeBadge({ value }) {
    const isNegative = Number(value) < 0;
    return (
        <span
            className={`inline-flex items-center gap-0.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isNegative
                    ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                    : "border-[#CFE0EE] bg-[#EAF2F8] text-[#1C4A6E]"
            }`}
        >
            {isNegative ? <ArrowDownRight className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
            {Math.abs(value)}%
        </span>
    );
}

function DateRangePicker({ filters }) {
    const [open, setOpen] = useState(false);
    const [range, setRange] = useState(filters);
    const apply = () => {
        setOpen(false);
        router.get("/analytics", range, { preserveState: true, preserveScroll: true });
    };

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#DCE6EE] bg-white px-4 py-2.5 text-xs font-semibold text-[#172B3A] shadow-sm transition hover:border-[#245D89]/40 hover:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#245D89]/25"
            >
                <CalendarDays className="h-4 w-4 text-[#245D89]" />
                {filters.from} — {filters.to}
            </button>
            {open && (
                <div className="absolute right-0 z-10 mt-2 grid w-64 gap-3 rounded-2xl border border-[#DCE6EE] bg-white p-4 shadow-xl">
                    <label className="text-xs font-medium text-[#172B3A]">
                        From
                        <input
                            type="date"
                            value={range.from}
                            onChange={(event) => setRange({ ...range, from: event.target.value })}
                            className="control mt-1 text-xs"
                        />
                    </label>
                    <label className="text-xs font-medium text-[#172B3A]">
                        To
                        <input
                            type="date"
                            value={range.to}
                            onChange={(event) => setRange({ ...range, to: event.target.value })}
                            className="control mt-1 text-xs"
                        />
                    </label>
                    <button
                        type="button"
                        onClick={apply}
                        className="rounded-xl bg-[#245D89] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#1C4A6E]"
                    >
                        Apply range
                    </button>
                </div>
            )}
        </div>
    );
}

function TotalSessions({ total, followUps, change, trend }) {
    return (
        <Card title="Total Sessions">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-4xl font-semibold tracking-tight text-[#172B3A]">{total}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-semibold text-[#354E63]">
                            {followUps} follow-up
                        </span>
                        <ChangeBadge value={change} />
                        <span className="text-xs text-[#5C7283]">vs. last month</span>
                    </div>
                </div>
                <div className="h-20 w-32">
                    <ResponsiveContainer>
                        <AreaChart data={trend}>
                            <defs>
                                <linearGradient id="sessionFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#4B86B4" stopOpacity=".38" />
                                    <stop offset="100%" stopColor="#4B86B4" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            <Area
                                type="monotone"
                                dataKey="v"
                                stroke="#245D89"
                                strokeWidth={2.2}
                                fill="url(#sessionFill)"
                                animationDuration={900}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </Card>
    );
}

function Concerns({ data, total }) {
    return (
        <Card title="Most Common Concerns">
            <div className="flex items-center gap-4">
                <div className="relative h-40 w-40 shrink-0">
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="value"
                                innerRadius={55}
                                outerRadius={80}
                                paddingAngle={2}
                                cornerRadius={4}
                                animationDuration={900}
                            >
                                {data.map((item, index) => (
                                    <Cell key={item.name} fill={chartColors[index % chartColors.length]} />
                                ))}
                            </Pie>
                            <Tooltip content={<TooltipCard />} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                        <strong className="text-xl text-[#172B3A]">{total}</strong>
                        <span className="text-[10px] text-[#5C7283]">Total</span>
                    </div>
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                    {data.map((item, index) => (
                        <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
                            <span className="flex min-w-0 items-center gap-2 text-[#5C7283]">
                                <i
                                    className="h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: chartColors[index % chartColors.length] }}
                                />
                                <span className="truncate">{item.name}</span>
                            </span>
                            <strong className="text-[#172B3A]">{item.value}%</strong>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
}

function Referrals({ referrals }) {
    return (
        <Card title="Student Referrals">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-4xl font-semibold tracking-tight text-[#172B3A]">{referrals.total}</p>
                    <div className="mt-2.5 flex items-center gap-2">
                        <ChangeBadge value={referrals.change} />
                        <span className="text-xs text-[#5C7283]">this period</span>
                    </div>
                </div>
                <div className="h-24 w-36">
                    <ResponsiveContainer>
                        <BarChart data={referrals.series}>
                            <XAxis dataKey="m" hide />
                            <YAxis hide />
                            <Tooltip content={<TooltipCard />} />
                            <Bar dataKey="v" fill="#4B86B4" radius={[6, 6, 0, 0]} animationDuration={900} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </Card>
    );
}

function ServiceTypes({ data }) {
    return (
        <Card title="Sessions by Service Type">
            <div className="h-48">
                <ResponsiveContainer>
                    <BarChart data={data} layout="vertical" margin={{ top: 0, right: 32, left: 4, bottom: 0 }}>
                        <XAxis type="number" domain={[0, 100]} hide />
                        <YAxis
                            type="category"
                            dataKey="name"
                            width={122}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: "#5C7283" }}
                            tickFormatter={pretty}
                        />
                        <Tooltip content={<TooltipCard />} />
                        <Bar
                            dataKey="value"
                            fill="#245D89"
                            barSize={12}
                            radius={4}
                            background={{ fill: "#EDF3F7", radius: 4 }}
                            animationDuration={900}
                        >
                            <LabelList
                                dataKey="value"
                                position="right"
                                formatter={(value) => `${value}%`}
                                style={{ fill: "#172B3A", fontSize: 10, fontWeight: 600 }}
                            />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
}

function MonthlyTrend({ data }) {
    return (
        <Card title="Monthly Trend" className="xl:col-span-2">
            <div className="h-64">
                <ResponsiveContainer>
                    <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                        <CartesianGrid vertical={false} stroke="#DCE6EE" strokeDasharray="4 5" />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#5C7283" }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#5C7283" }} />
                        <Tooltip content={<TooltipCard />} />
                        <Line
                            type="monotone"
                            dataKey="appointments"
                            name="Appointments"
                            stroke="#7BAFD4"
                            strokeWidth={2.2}
                            dot={{ r: 3.5, fill: "#7BAFD4" }}
                            animationDuration={900}
                        />
                        <Line
                            type="monotone"
                            dataKey="completed"
                            name="Completed Sessions"
                            stroke="#245D89"
                            strokeWidth={2.2}
                            dot={{ r: 3.5, fill: "#245D89" }}
                            animationDuration={900}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-3 flex justify-center gap-6 text-xs font-medium text-[#5C7283]">
                <span className="inline-flex items-center gap-2">
                    <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#7BAFD4]" />
                    Appointments
                </span>
                <span className="inline-flex items-center gap-2">
                    <i className="inline-block h-2.5 w-2.5 rounded-full bg-[#245D89]" />
                    Completed Sessions
                </span>
            </div>
        </Card>
    );
}

export default function Analytics({
    total,
    followUps = 1,
    totalChange,
    sessionsTrend,
    concerns,
    referrals,
    serviceTypes,
    monthly,
    topConcerns,
    filters,
}) {
    const monthlyScheduled = (monthly || []).reduce((sum, row) => sum + Number(row.appointments || 0), 0);
    const monthlyCompleted = (monthly || []).reduce((sum, row) => sum + Number(row.completed || 0), 0);
    const completionRate = monthlyScheduled > 0 ? Math.round((monthlyCompleted / monthlyScheduled) * 100) : 0;
    const followUpShare = total > 0 ? Math.round((followUps / total) * 100) : 0;
    const leadingConcern = topConcerns?.[0]?.name || concerns?.[0]?.name || "None recorded";

    return (
        <Office title="Analytics" eyebrow={null} action={<DateRangePicker filters={filters} />}>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                <TotalSessions total={total} followUps={followUps} change={totalChange} trend={sessionsTrend} />
                <Concerns data={concerns} total={total} />
                <Referrals referrals={referrals} />
                <ServiceTypes data={serviceTypes} />
                <MonthlyTrend data={monthly} />
                <Card title="Top 5 Student Concerns">
                    <div className="space-y-3.5">
                        {topConcerns.map((item, index) => (
                            <div key={item.name} className="flex items-center gap-3 text-sm">
                                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#EAF2F8] text-xs font-semibold text-[#245D89]">
                                    {index + 1}
                                </span>
                                <span className="flex-1 truncate text-[#354E63]">{item.name}</span>
                                <strong className="text-[#172B3A]">{item.count}</strong>
                            </div>
                        ))}
                    </div>
                </Card>
                <Card title="Period Highlights" className="md:col-span-2 xl:col-span-2">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-xl border border-[#E4EDF4] bg-[#F6F9FC] p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-[#5C7283]">
                                <CheckCircle2 className="h-4 w-4 text-[#245D89]" />
                                Completion Rate
                            </div>
                            <p className="mt-3 text-2xl font-semibold text-[#172B3A]">{completionRate}%</p>
                            <p className="mt-1 text-xs text-[#5C7283]">
                                {monthlyCompleted} of {monthlyScheduled} scheduled
                            </p>
                        </div>
                        <div className="rounded-xl border border-[#E4EDF4] bg-[#F6F9FC] p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-[#5C7283]">
                                <RefreshCw className="h-4 w-4 text-[#245D89]" />
                                Follow-up Share
                            </div>
                            <p className="mt-3 text-2xl font-semibold text-[#172B3A]">{followUpShare}%</p>
                            <p className="mt-1 text-xs text-[#5C7283]">{followUps} follow-up sessions</p>
                        </div>
                        <div className="rounded-xl border border-[#E4EDF4] bg-[#F6F9FC] p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-[#5C7283]">
                                <Sparkles className="h-4 w-4 text-[#245D89]" />
                                Leading Concern
                            </div>
                            <p className="mt-3 truncate text-lg font-semibold text-[#172B3A]">{leadingConcern}</p>
                            <p className="mt-1 text-xs text-[#5C7283]">
                                {filters.from} to {filters.to}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>
        </Office>
    );
}
