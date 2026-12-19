import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useLang } from "@/i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, FileText, IndianRupee, Phone, CheckCircle2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useApplications } from "@/contexts/ApplicationContext";
import { useServiceCatalog } from "@/contexts/ServiceCatalogContext";
import { Textarea } from "@/components/ui/textarea";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FILE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
];
const ServiceDetailPage = () => {
    const { id } = useParams();
    const { t } = useLang();
    const navigate = useNavigate();
    const { user, status, isAdmin, isSuspended } = useAuth();
    const { submitApplication } = useApplications();
    const { getServiceById } = useServiceCatalog();
    const service = id ? getServiceById(id) : undefined;
    const [form, setForm] = useState({
        name: user?.user_metadata?.full_name ?? "",
        phone: "",
        extraFields: {},
        submittedDocuments: {},
        dynamicFieldFiles: {},
        paymentProof: null,
        paymentProofPreview: "",
        transactionId: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const dynamicFileFields = useMemo(() => service?.form_schema.filter((field) => field.type === "file") ?? [], [service?.form_schema]);
    useEffect(() => {
        if (!user?.user_metadata?.full_name)
            return;
        setForm((prev) => ({ ...prev, name: String(user.user_metadata.full_name) }));
    }, [user]);
    const canApply = !isAdmin && !isSuspended;
    if (!service) {
        return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1 container-rural py-20 text-center", children: [_jsx("h1", { className: "text-2xl font-bold mb-4", children: t("not_found_title") }), _jsx(Button, { onClick: () => navigate("/services"), variant: "outline", children: t("back") })] }), _jsx(Footer, {})] }));
    }
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1", children: [_jsx("section", { className: "hero-bg border-b border-border", children: _jsxs("div", { className: "container-rural py-12 sm:py-16", children: [_jsxs(Link, { to: "/services", className: "inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline min-h-0 mb-6", children: [_jsx(ArrowLeft, { className: "h-4 w-4" }), " ", t("back")] }), _jsx("div", { className: "chip chip-primary mb-4", children: t(`cat_${service.category}`) }), _jsx("h1", { className: "text-3xl sm:text-5xl font-extrabold mb-4 max-w-3xl", children: service.title }), _jsx("p", { className: "text-base sm:text-lg text-muted-foreground max-w-2xl", children: service.details || service.description }), service.image_url && (_jsx("div", { className: "mt-6 max-w-3xl rounded-2xl overflow-hidden border border-border bg-muted/30", children: _jsx("img", { src: service.image_url, alt: service.title, className: "w-full max-h-[320px] object-cover", loading: "lazy" }) }))] }) }), _jsx("section", { className: "section-pad", children: _jsxs("div", { className: "container-rural grid lg:grid-cols-3 gap-6", children: [_jsx("div", { className: "lg:col-span-2 space-y-4", children: _jsxs("div", { className: "card-soft p-6", children: [_jsxs("div", { className: "flex items-center gap-2 mb-4", children: [_jsx(FileText, { className: "h-5 w-5 text-primary" }), _jsx("h2", { className: "text-lg font-bold", children: t("required_docs") })] }), _jsx("ul", { className: "grid sm:grid-cols-2 gap-2.5", children: service.required_documents.map((documentName) => (_jsxs("li", { className: "flex items-start gap-2 p-3 rounded-xl bg-muted/60", children: [_jsx(CheckCircle2, { className: "h-5 w-5 text-primary shrink-0 mt-0.5" }), _jsx("span", { className: "text-sm font-medium text-foreground", children: documentName })] }, documentName))) })] }) }), _jsxs("aside", { className: "space-y-4", children: [_jsxs("div", { className: "card-soft p-5 flex items-start gap-3", children: [_jsx("div", { className: "h-10 w-10 rounded-lg bg-primary-soft flex items-center justify-center shrink-0", children: _jsx(IndianRupee, { className: "h-5 w-5 text-primary" }) }), _jsxs("div", { children: [_jsx("div", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider", children: "Fee" }), _jsx("div", { className: "font-bold text-foreground", children: service.fee_amount > 0 ? `₹${service.fee_amount.toFixed(2)}` : "Free" }), service.fee_note && (_jsx("div", { className: "text-xs text-muted-foreground mt-1", children: service.fee_note }))] })] }), _jsxs("div", { className: "card-soft p-5 flex items-start gap-3", children: [_jsx("div", { className: "h-10 w-10 rounded-lg bg-secondary-soft flex items-center justify-center shrink-0", children: _jsx(CreditCard, { className: "h-5 w-5 text-secondary" }) }), _jsxs("div", { children: [_jsx("div", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wider", children: "Payment Mode" }), _jsx("div", { className: "font-bold text-foreground", children: service.payment_provider === "none" ? "No gateway selected" : `${service.payment_provider} (dummy)` }), _jsx("div", { className: "text-xs text-muted-foreground mt-1", children: "Gateway is kept dummy for now and ready for integration." })] })] }), _jsxs("div", { className: "card-soft p-6", children: [_jsx("h3", { className: "font-bold text-lg mb-1", children: t("apply_title") }), _jsx("p", { className: "text-sm text-muted-foreground mb-4", children: canApply ? t("apply_sub") : "This account type cannot apply for services." }), canApply ? (_jsxs("form", { className: "space-y-3", onSubmit: async (e) => {
                                                        e.preventDefault();
                                                        if (status !== "authenticated" || !user) {
                                                            navigate("/login", { state: { from: `/services/${service.id}` } });
                                                            return;
                                                        }
                                                        if (!form.name.trim() || !form.phone.trim()) {
                                                            toast.error(t("apply_err_required"));
                                                            return;
                                                        }
                                                        if (!/^\d{10}$/.test(form.phone.trim())) {
                                                            toast.error(t("apply_err_phone"));
                                                            return;
                                                        }
                                                        const missingDocuments = service.required_documents.filter((documentName) => !form.submittedDocuments[documentName]);
                                                        if (missingDocuments.length > 0) {
                                                            toast.error(`Missing documents: ${missingDocuments.join(", ")}`);
                                                            return;
                                                        }
                                                        const invalidField = service.form_schema.find((field) => {
                                                            if (!field.required || field.type === "file")
                                                                return false;
                                                            const value = form.extraFields[field.key] ?? "";
                                                            if (field.type === "checkbox")
                                                                return value !== "true";
                                                            return !value.trim();
                                                        });
                                                        if (invalidField) {
                                                            toast.error(`Please fill: ${invalidField.label}`);
                                                            return;
                                                        }
                                                        const missingDynamicFileField = dynamicFileFields.find((field) => field.required && !form.dynamicFieldFiles[field.key]);
                                                        if (missingDynamicFileField) {
                                                            toast.error(`Please upload: ${missingDynamicFileField.label}`);
                                                            return;
                                                        }
                                                        if (service.fee_amount > 0 && !form.paymentProof) {
                                                            toast.error("Please upload payment screenshot before submit.");
                                                            return;
                                                        }
                                                        setSubmitting(true);
                                                        try {
                                                            const uploadedDocuments = await uploadDocuments({
                                                                serviceId: service.id,
                                                                userId: user.id,
                                                                documents: {
                                                                    ...Object.fromEntries(Object.entries(form.submittedDocuments).map(([key, file]) => [key, { file, kind: "required_document" }])),
                                                                    ...Object.fromEntries(dynamicFileFields.map((field) => [field.label, { file: form.dynamicFieldFiles[field.key], kind: "dynamic_field_file" }])),
                                                                    ...(form.paymentProof ? { "Payment Screenshot": { file: form.paymentProof, kind: "payment_proof" } } : {}),
                                                                },
                                                            });
                                                            const newApplication = await submitApplication({
                                                                user_name: form.name.trim(),
                                                                phone: form.phone.trim(),
                                                                service_id: service.id,
                                                                service_name: service.title,
                                                                form_payload: service.form_schema.reduce((acc, field) => {
                                                                    acc[field.key] = form.extraFields[field.key] ?? "";
                                                                    return acc;
                                                                }, {}),
                                                                submitted_documents: uploadedDocuments,
                                                                payment_status: service.fee_amount > 0 ? "pending" : "verified",
                                                                payment_provider: service.payment_provider,
                                                                payment_reference: form.transactionId || undefined,
                                                                transaction_id: form.transactionId || undefined,
                                                                amount: service.fee_amount,
                                                            });
                                                            toast.success(`${t("apply_success")} ${newApplication.code}`);
                                                            navigate("/dashboard");
                                                        }
                                                        catch {
                                                            toast.error(t("apply_err_submit"));
                                                        }
                                                        finally {
                                                            setSubmitting(false);
                                                        }
                                                    }, children: [_jsxs("div", { children: [_jsx(Label, { htmlFor: "apply-name", children: t("register_name") }), _jsx(Input, { id: "apply-name", value: form.name, onChange: (e) => setForm((prev) => ({ ...prev, name: e.target.value })), className: "mt-1.5 rounded-xl", disabled: submitting })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "apply-phone", children: t("form_phone") }), _jsx(Input, { id: "apply-phone", value: form.phone, onChange: (e) => setForm((prev) => ({ ...prev, phone: e.target.value })), className: "mt-1.5 rounded-xl", placeholder: t("form_phone_placeholder"), disabled: submitting })] }), service.form_schema.map((field) => (_jsxs("div", { children: [_jsx(Label, { htmlFor: `apply-extra-${field.id}`, children: field.label }), field.type === "textarea" ? (_jsx(Textarea, { id: `apply-extra-${field.id}`, value: form.extraFields[field.key] ?? "", onChange: (e) => setForm((prev) => ({
                                                                        ...prev,
                                                                        extraFields: { ...prev.extraFields, [field.key]: e.target.value },
                                                                    })), className: "mt-1.5 rounded-xl", disabled: submitting })) : field.type === "select" ? (_jsxs("select", { id: `apply-extra-${field.id}`, value: form.extraFields[field.key] ?? "", onChange: (e) => setForm((prev) => ({
                                                                        ...prev,
                                                                        extraFields: { ...prev.extraFields, [field.key]: e.target.value },
                                                                    })), className: "mt-1.5 w-full rounded-xl border border-border bg-background h-10 px-3 text-sm", disabled: submitting, children: [_jsx("option", { value: "", children: "Select an option" }), (field.options ?? []).map((option) => (_jsx("option", { value: option, children: option }, `${field.id}-${option}`)))] })) : field.type === "radio" ? (_jsx("div", { className: "mt-2 flex flex-wrap gap-3", children: (field.options ?? []).map((option) => (_jsxs("label", { className: "inline-flex items-center gap-2 text-sm", children: [_jsx("input", { type: "radio", name: `apply-extra-${field.id}`, value: option, checked: (form.extraFields[field.key] ?? "") === option, onChange: (e) => setForm((prev) => ({
                                                                                    ...prev,
                                                                                    extraFields: { ...prev.extraFields, [field.key]: e.target.value },
                                                                                })), disabled: submitting }), _jsx("span", { children: option })] }, `${field.id}-${option}`))) })) : field.type === "checkbox" ? (_jsxs("label", { className: "mt-2 inline-flex items-center gap-2 text-sm", children: [_jsx("input", { id: `apply-extra-${field.id}`, type: "checkbox", checked: (form.extraFields[field.key] ?? "") === "true", onChange: (e) => setForm((prev) => ({
                                                                                ...prev,
                                                                                extraFields: { ...prev.extraFields, [field.key]: e.target.checked ? "true" : "false" },
                                                                            })), disabled: submitting }), _jsx("span", { children: "Yes" })] })) : field.type === "file" ? (_jsxs("div", { children: [_jsx(Input, { id: `apply-extra-${field.id}`, type: "file", className: "mt-1.5 rounded-xl", disabled: submitting, accept: ".jpg,.jpeg,.png,.webp,.pdf", onChange: (e) => {
                                                                                const file = e.target.files?.[0] ?? null;
                                                                                const validationError = file ? validateUploadFile(file) : null;
                                                                                if (validationError) {
                                                                                    toast.error(validationError);
                                                                                    return;
                                                                                }
                                                                                setForm((prev) => ({
                                                                                    ...prev,
                                                                                    dynamicFieldFiles: { ...prev.dynamicFieldFiles, [field.key]: file },
                                                                                }));
                                                                            } }), form.dynamicFieldFiles[field.key] && (_jsx("div", { className: "text-xs text-muted-foreground mt-1", children: form.dynamicFieldFiles[field.key]?.name }))] })) : (_jsx(Input, { id: `apply-extra-${field.id}`, type: field.type === "number" || field.type === "date" ? field.type : "text", value: form.extraFields[field.key] ?? "", onChange: (e) => setForm((prev) => ({
                                                                        ...prev,
                                                                        extraFields: { ...prev.extraFields, [field.key]: e.target.value },
                                                                    })), className: "mt-1.5 rounded-xl", disabled: submitting }))] }, field.id))), service.required_documents.map((documentName) => (_jsxs("div", { children: [_jsx(Label, { htmlFor: `apply-doc-${documentName}`, children: documentName }), _jsx(Input, { id: `apply-doc-${documentName}`, type: "file", className: "mt-1.5 rounded-xl", disabled: submitting, accept: ".jpg,.jpeg,.png,.webp,.pdf", onChange: (e) => {
                                                                        const file = e.target.files?.[0] ?? null;
                                                                        const validationError = file ? validateUploadFile(file) : null;
                                                                        if (validationError) {
                                                                            toast.error(validationError);
                                                                            return;
                                                                        }
                                                                        setForm((prev) => ({
                                                                            ...prev,
                                                                            submittedDocuments: {
                                                                                ...prev.submittedDocuments,
                                                                                [documentName]: file ?? null,
                                                                            },
                                                                        }));
                                                                    } }), form.submittedDocuments[documentName] && (_jsx("div", { className: "text-xs text-muted-foreground mt-1", children: form.submittedDocuments[documentName]?.name }))] }, documentName))), service.fee_amount > 0 && (_jsxs("div", { className: "rounded-xl border border-border p-3 bg-muted/30 space-y-2", children: [_jsxs("div", { className: "text-sm font-semibold", children: ["Manual payment: \u20B9", service.fee_amount.toFixed(2)] }), _jsx("div", { className: "text-xs text-muted-foreground", children: "Scan the QR and pay manually, then upload screenshot." }), service.payment_qr_image_url ? (_jsx("div", { className: "rounded-lg overflow-hidden border border-border bg-background max-w-xs", children: _jsx("img", { src: service.payment_qr_image_url, alt: `${service.title} payment QR`, className: "w-full h-auto object-contain", loading: "lazy" }) })) : (_jsx("div", { className: "text-xs text-warning", children: "Payment QR not configured by admin yet." })), _jsxs("div", { children: [_jsx(Label, { htmlFor: "payment-proof", children: "Payment screenshot / proof" }), _jsx(Input, { id: "payment-proof", type: "file", className: "mt-1.5 rounded-xl", accept: ".jpg,.jpeg,.png,.webp,.pdf", disabled: submitting, onChange: (e) => {
                                                                                const file = e.target.files?.[0] ?? null;
                                                                                const validationError = file ? validateUploadFile(file) : null;
                                                                                if (validationError) {
                                                                                    toast.error(validationError);
                                                                                    return;
                                                                                }
                                                                                const preview = file && file.type.startsWith("image/") ? URL.createObjectURL(file) : "";
                                                                                setForm((prev) => ({
                                                                                    ...prev,
                                                                                    paymentProof: file,
                                                                                    paymentProofPreview: preview,
                                                                                }));
                                                                            } }), form.paymentProof && (_jsx("div", { className: "text-xs text-muted-foreground mt-1", children: form.paymentProof.name })), form.paymentProofPreview && (_jsx("img", { src: form.paymentProofPreview, alt: "Payment proof preview", className: "mt-2 max-h-40 rounded-lg border border-border object-contain bg-background" }))] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "payment-ref", children: "Transaction ID / UTR (optional)" }), _jsx(Input, { id: "payment-ref", value: form.transactionId, onChange: (e) => setForm((prev) => ({ ...prev, transactionId: e.target.value })), className: "mt-1.5 rounded-xl", disabled: submitting })] })] })), _jsx(Button, { type: "submit", className: "w-full rounded-xl h-11 font-semibold", children: submitting ? `${t("apply_btn")}...` : t("apply_btn") })] })) : (_jsx("div", { className: "rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground", children: "Admin and suspended accounts are restricted from citizen service applications." }))] }), _jsxs("div", { className: "card-soft p-6 bg-primary text-primary-foreground border-primary", children: [_jsx("h3", { className: "font-bold text-lg mb-2", children: t("cta_contact") }), _jsx("p", { className: "text-sm text-primary-foreground/80 mb-4", children: t("contact_sub") }), _jsxs("div", { className: "space-y-2", children: [_jsx(Button, { asChild: true, size: "lg", variant: "secondary", className: "w-full rounded-xl h-12 font-semibold", children: _jsxs("a", { href: "tel:+917264953363", children: [_jsx(Phone, { className: "mr-2 h-4 w-4" }), " +91 72649 53363"] }) }), _jsx(Button, { onClick: () => { toast.success(t("form_success")); navigate("/contact"); }, variant: "outline", className: "w-full rounded-xl h-12 bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground font-semibold", children: t("nav_contact") })] })] })] })] }) })] }), _jsx(Footer, {})] }));
};
export default ServiceDetailPage;
async function uploadDocuments({ serviceId, userId, documents, }) {
    const entries = Object.entries(documents).filter(([, value]) => Boolean(value.file));
    if (entries.length === 0)
        return [];
    if (!isSupabaseConfigured || !supabase) {
        return entries.map(([label, value]) => ({
            name: value.file?.name || label,
            kind: value.kind,
            mime_type: value.file?.type,
            size: value.file?.size,
            uploaded_at: new Date().toISOString(),
        }));
    }
    const uploaded = [];
    for (const [label, value] of entries) {
        const file = value.file;
        if (!file)
            continue;
        const ext = getFileExtension(file.name);
        const storagePath = `${userId}/${serviceId}/${Date.now()}-${generateStorageId()}-${slugifyLabel(label)}${ext}`;
        const { error } = await supabase.storage.from("application-documents").upload(storagePath, file);
        if (error)
            throw error;
        uploaded.push({
            name: label,
            kind: value.kind,
            path: storagePath,
            mime_type: file.type,
            size: file.size,
            uploaded_at: new Date().toISOString(),
        });
    }
    return uploaded;
}
function getFileExtension(name) {
    const idx = name.lastIndexOf(".");
    if (idx <= 0 || idx === name.length - 1)
        return "";
    return name.slice(idx).replace(/[^a-zA-Z0-9.]/g, "");
}
function generateStorageId() {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID();
    }
    return Math.random().toString(36).slice(2, 14);
}
function slugifyLabel(label) {
    return label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "document";
}
function validateUploadFile(file) {
    if (file.size > MAX_UPLOAD_SIZE_BYTES)
        return "File size should be 5MB or less.";
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        return "Only JPG, PNG, WEBP, and PDF files are allowed.";
    }
    return null;
}
