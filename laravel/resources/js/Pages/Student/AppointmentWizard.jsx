import { useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import Office from "@/Components/Office";
import { ArrowLeft, Check } from "lucide-react";
import WizardStep1Review from "./Wizard/WizardStep1Review";
import WizardStep2Questionnaire from "./Wizard/WizardStep2Questionnaire";
import WizardStep3Signature from "./Wizard/WizardStep3Signature";
import WizardStep4Preview from "./Wizard/WizardStep4Preview";

const WIZARD_STEPS = [
    { num: 1, title: "Profile" },
    { num: 2, title: "Visit & Time" },
    { num: 3, title: "Sign" },
    { num: 4, title: "Review" },
];

export default function AppointmentWizard({
    student,
    colleges = [],
    programs = {},
}) {
    const [step, setStep] = useState(1);
    const personal = student?.personal_details ?? {};
    const addr = student?.address ?? {};
    const med = student?.medical_history ?? {};
    const sub = med?.substance_use ?? {};

    // Step 1: Profile & Medical in-place review form
    const profileForm = useForm({
        first_name: personal.first_name || "",
        middle_name: personal.middle_name || "",
        last_name: personal.last_name || "",
        school_id_number:
            personal.school_id_number || student?.school_id_number || "",
        college:
            personal.college ||
            (typeof student?.college === "string"
                ? student?.college
                : student?.college?.code || "CAS"),
        program: personal.program || "",
        year_level: String(personal.year_level || student?.year_level || "1"),
        dob: personal.dob || student?.dob || "",
        marital_status: personal.marital_status || "Single",
        phone_number: personal.phone_number || student?.phone_number || "",
        facebook_messenger_username: student?.facebook_messenger_username || "",
        address: {
            province: addr.province || addr.state_province || "",
            city_municipality: addr.city_municipality || addr.city || "",
            barangay: addr.barangay || "",
            zip_code: addr.zip_code || addr.postal_zip || "",
            street_subdivision: addr.street_subdivision || addr.street || "",
        },
        emergency_name: student?.emergency_contact?.name || "",
        emergency_relationship:
            student?.emergency_contact?.relationship_to_client || "",
        emergency_phone: student?.emergency_contact?.phone || "",
        medical_history: {
            conditions: med.conditions || [],
            other_conditions_specify: med.other_conditions_specify || "",
            on_prescription_meds: med.on_prescription_meds ?? false,
            current_meds_specify: med.current_meds_specify || "",
            recent_surgeries_past_5_yrs:
                med.recent_surgeries_past_5_yrs ?? false,
            surgeries_specify: med.surgeries_specify || "",
            family_medical_history_notes:
                med.family_medical_history_notes || "",
            substance_use: {
                tobacco_vape: sub.tobacco_vape || "No",
                alcohol: sub.alcohol || "No",
                caffeine: sub.caffeine || "No",
                drugs: sub.drugs || "No",
            },
        },
        is_sworn_truthful: true,
        signed_agreement: true,
    });

    // Step 2 & 3: Questionnaire and Signature form for Appointment Creation
    const appointmentForm = useForm({
        channel: "face_to_face",
        scheduled_date: "",
        scheduled_time: "08:00",
        emotional_mood: "",
        urgency_preference: "scheduled_fine",
        reason: "",
        expectations: "",
        average_sleep: "6 - 7 hours",
        prior_consultation: false,
        prior_consultation_details: "",
        additional_comments: "",
        signed_declaration: false,
        signature: "",
        signature_type: "drawn",
        typed_signature:
            `${personal.first_name || ""} ${personal.last_name || ""}`.trim(),
    });

    const [updateSuccess, setUpdateSuccess] = useState(false);
    const [updateFeedbackMessage, setUpdateFeedbackMessage] = useState("");

    // Step 1: Save profile updates
    const handleUpdateProfile = (e) => {
        if (e) e.preventDefault();
        setUpdateSuccess(false);
        setUpdateFeedbackMessage("");
        profileForm.post(route("personal-information.store", {}, false), {
            preserveScroll: true,
            onSuccess: () => {
                setUpdateSuccess(true);
                setUpdateFeedbackMessage(
                    "Your personal and medical information has been updated and saved successfully.",
                );
                setTimeout(() => {
                    setUpdateSuccess(false);
                    setUpdateFeedbackMessage("");
                }, 4000);
            },
            onError: () => {
                setUpdateFeedbackMessage(
                    "Failed to update profile. Please ensure all required fields are filled properly.",
                );
            },
        });
    };

    // Step 4: Final submission to store appointment
    const handleFinalSubmit = () => {
        const payload = {
            channel: appointmentForm.data.channel || "face_to_face",
            scheduled_date: appointmentForm.data.scheduled_date,
            scheduled_time: appointmentForm.data.scheduled_time,
            emotional_mood: appointmentForm.data.emotional_mood || "neutral",
            urgency_preference:
                appointmentForm.data.urgency_preference || "scheduled_fine",
            reason: appointmentForm.data.reason,
            expectations: appointmentForm.data.expectations,
            average_sleep: appointmentForm.data.average_sleep,
            prior_consultation: appointmentForm.data.prior_consultation,
            prior_consultation_details:
                appointmentForm.data.prior_consultation_details,
            additional_comments: appointmentForm.data.additional_comments,
            signed_declaration: appointmentForm.data.signed_declaration,
            signature:
                appointmentForm.data.signature ||
                appointmentForm.data.typed_signature,
        };

        appointmentForm.transform(() => payload);
        appointmentForm.post(route("appointments.store", {}, false), {
                onError: (errors) => {
                    if (
                        errors.channel ||
                        errors.scheduled_date ||
                        errors.scheduled_time ||
                        errors.emotional_mood
                    )
                        setStep(2);
                },
                onSuccess: () => {
                    // Controller will redirect to appointments index with flash message
                },
            });
    };

    const clientFullName =
        `${profileForm.data.first_name} ${profileForm.data.middle_name} ${profileForm.data.last_name}`.trim();

    return (
        <Office
            title="Book a session"
            eyebrow={null}
            action={
                <Link
                    href={route("appointments.index")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE0EE] bg-white px-3.5 py-2 text-xs font-semibold text-[#245D89] shadow-xs transition hover:bg-[#EAF2F8]"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Appointments</span>
                </Link>
            }
        >
            {/* Clean Connected Horizontal Stepper */}
            <nav aria-label="Booking steps" className="mb-6">
                <ol className="flex items-center justify-between gap-2 rounded-2xl border border-[#DCE6EE] bg-white/90 px-4 py-3 shadow-[0_4px_16px_rgba(23,43,58,0.04)] backdrop-blur-xs sm:px-6">
                    {WIZARD_STEPS.map((s, idx) => {
                        const completed = s.num < step;
                        const active = s.num === step;
                        return (
                            <li
                                key={s.num}
                                className="flex flex-1 items-center gap-2 last:flex-none"
                            >
                                <button
                                    type="button"
                                    onClick={() => completed && setStep(s.num)}
                                    disabled={s.num > step}
                                    className={`flex items-center gap-2 rounded-lg text-xs font-semibold transition ${
                                        completed
                                            ? "text-[#3B7A57] hover:opacity-80"
                                            : active
                                              ? "text-[#172B3A]"
                                              : "text-slate-400 cursor-not-allowed"
                                    }`}
                                >
                                    <span
                                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition ${
                                            completed
                                                ? "bg-[#3B7A57] text-white"
                                                : active
                                                  ? "bg-[#245D89] text-white ring-4 ring-[#EAF2F8]"
                                                  : "bg-slate-100 text-slate-400 border border-slate-200"
                                        }`}
                                    >
                                        {completed ? (
                                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                        ) : (
                                            s.num
                                        )}
                                    </span>
                                    <span className="hidden sm:inline whitespace-nowrap">
                                        {s.title}
                                    </span>
                                </button>
                                {idx < WIZARD_STEPS.length - 1 && (
                                    <div
                                        className={`h-[2px] flex-1 rounded-full ${
                                            completed
                                                ? "bg-[#3B7A57]/60"
                                                : "bg-slate-200"
                                        }`}
                                    />
                                )}
                            </li>
                        );
                    })}
                </ol>
            </nav>

            {/* STEP 1: REVIEW PERSONAL & MEDICAL INFORMATION */}
            {step === 1 && (
                <WizardStep1Review
                    profileForm={profileForm}
                    colleges={colleges}
                    programs={programs}
                    onUpdateProfile={handleUpdateProfile}
                    onContinue={() => setStep(2)}
                    updateSuccess={updateSuccess}
                    updateFeedbackMessage={updateFeedbackMessage}
                />
            )}

            {/* STEP 2: INITIAL VISIT QUESTIONNAIRE */}
            {step === 2 && (
                <WizardStep2Questionnaire
                    appointmentForm={appointmentForm}
                    onBack={() => setStep(1)}
                    onContinue={() => setStep(3)}
                />
            )}

            {/* STEP 3: TRUTHFULNESS VERIFICATION & DIGITAL SIGNATURE */}
            {step === 3 && (
                <WizardStep3Signature
                    appointmentForm={appointmentForm}
                    clientFullName={clientFullName}
                    onBack={() => setStep(2)}
                    onContinue={() => setStep(4)}
                />
            )}

            {/* STEP 4: DOCUMENT PREVIEW & SUBMISSION */}
            {step === 4 && (
                <WizardStep4Preview
                    profileForm={profileForm}
                    appointmentForm={appointmentForm}
                    clientFullName={clientFullName}
                    onBack={() => setStep(3)}
                    onSubmit={handleFinalSubmit}
                />
            )}
        </Office>
    );
}
