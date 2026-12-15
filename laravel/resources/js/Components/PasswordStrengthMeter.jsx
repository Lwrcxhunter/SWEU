import { Check } from "lucide-react";

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%&*?";
const ALL_CHARS = UPPER + LOWER + DIGITS + SYMBOLS;

function randomIndex(max) {
    if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return arr[0] % max;
    }
    return Math.floor(Math.random() * max);
}

export function generateSecurePassword(length = 14) {
    const targetLength = Math.max(12, length);
    const chars = [
        UPPER[randomIndex(UPPER.length)],
        UPPER[randomIndex(UPPER.length)],
        LOWER[randomIndex(LOWER.length)],
        LOWER[randomIndex(LOWER.length)],
        DIGITS[randomIndex(DIGITS.length)],
        DIGITS[randomIndex(DIGITS.length)],
        SYMBOLS[randomIndex(SYMBOLS.length)],
    ];

    while (chars.length < targetLength) {
        chars.push(ALL_CHARS[randomIndex(ALL_CHARS.length)]);
    }

    for (let i = chars.length - 1; i > 0; i -= 1) {
        const j = randomIndex(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    return chars.join("");
}

export function evaluatePasswordPolicy(password = "", confirmPassword = null) {
    const hasLength = password.length >= 12;
    const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    const matches =
        confirmPassword === null
            ? true
            : Boolean(confirmPassword) && password === confirmPassword;

    let score = 0;
    if (password.length >= 8) score += 1;
    if (hasLength) score += 1;
    if (hasMixedCase) score += 1;
    if (hasNumber) score += 1;
    if (hasSymbol) score += 1;

    let level = { segments: 0, label: "", textClass: "text-[#5C7283]", barClass: "bg-[#DCE6EE]" };
    if (password) {
        if (score <= 2) {
            level = { segments: 1, label: "Weak", textClass: "text-[#B91C1C]", barClass: "bg-[#DC2626]" };
        } else if (score === 3) {
            level = { segments: 2, label: "Fair", textClass: "text-[#B45309]", barClass: "bg-[#D97706]" };
        } else if (score === 4) {
            level = { segments: 3, label: "Good", textClass: "text-[#245D89]", barClass: "bg-[#245D89]" };
        } else {
            level = { segments: 4, label: "Strong", textClass: "text-[#2E6245]", barClass: "bg-[#3B7A57]" };
        }
    }

    return {
        hasLength,
        hasMixedCase,
        hasNumber,
        hasSymbol,
        matches,
        meetsPolicy: hasLength && hasMixedCase && hasNumber && matches,
        ...level,
    };
}

export default function PasswordStrengthMeter({
    password = "",
    confirmPassword = null,
    showChecklist = true,
}) {
    const policy = evaluatePasswordPolicy(password, confirmPassword);

    if (!password && !showChecklist) {
        return null;
    }

    const rules = [
        { key: "len", label: "12+ characters", ok: policy.hasLength },
        { key: "case", label: "Upper & lowercase", ok: policy.hasMixedCase },
        { key: "num", label: "Includes a number", ok: policy.hasNumber },
        ...(confirmPassword !== null
            ? [{ key: "match", label: "Passwords match", ok: policy.matches }]
            : []),
    ];

    return (
        <div className="space-y-2 pt-1">
            {password && (
                <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-[#5C7283]">Password strength</span>
                        <span className={`font-semibold ${policy.textClass}`}>{policy.label}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((seg) => (
                            <div
                                key={seg}
                                className={`h-1.5 rounded-full transition-colors ${
                                    seg <= policy.segments ? policy.barClass : "bg-[#E2EBF2]"
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}

            {showChecklist && (
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px]">
                    {rules.map((rule) => (
                        <span
                            key={rule.key}
                            className={`inline-flex items-center gap-1 transition-colors ${
                                rule.ok ? "font-semibold text-[#2E6245]" : "text-[#5C7283]"
                            }`}
                        >
                            <Check
                                className={`h-3 w-3 ${rule.ok ? "text-[#3B7A57]" : "text-[#B8C7D4]"}`}
                            />
                            {rule.label}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}
