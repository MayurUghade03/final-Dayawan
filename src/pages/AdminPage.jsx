import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLang } from "@/i18n/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { STATUS_FLOW, useApplications } from "@/contexts/ApplicationContext";
import { Navigate } from "react-router-dom";
import { StatusBadge } from "@/components/StatusBadge";
import { toast } from "sonner";
import { useEffect, useMemo, useState } from "react";
import { useServiceCatalog } from "@/contexts/ServiceCatalogContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { Download, Eye, FileText, FolderOpen, Phone, Search, Trash2, Users } from "lucide-react";
const STATUS_LABEL_KEYS = {
    submitted: "status_submitted",
    received: "status_received",
    processing: "status_processing",
    ready: "status_ready",
    completed: "status_completed",
};
const SECTIONS = [
    { id: "overview", label: "Dashboard Overview", icon: FileText },
    { id: "services", label: "Service Management", icon: FolderOpen },
    { id: "users", label: "User Management", icon: Users },
    { id: "documents", label: "Document Management", icon: FileText },
    { id: "queue", label: "Application Queue", icon: FileText },
    { id: "contacts", label: "Contact Requests", icon: Phone },
];
const AdminPage = () => {
    const { t } = useLang();
    const { status, isAdmin } = useAuth();
    const { applications, updateApplicationStatus, updateApplicationPaymentStatus, deleteApplication, deleteApplicationDocument, } = useApplications();
    const { services, upsertService, deleteService, setServiceActive, createServiceDraft } = useServiceCatalog();
    const [activeSection, setActiveSection] = useState("overview");
    const [selectedServiceId, setSelectedServiceId] = useState("");
    const [editingService, setEditingService] = useState(null);
    const [savingService, setSavingService] = useState(false);
    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [savingUserId, setSavingUserId] = useState("");
    const [contactRequests, setContactRequests] = useState([]);
    const [loadingContacts, setLoadingContacts] = useState(false);
    const [updatingContactId, setUpdatingContactId] = useState("");
    const [documentSearch, setDocumentSearch] = useState("");
    const [queueSearch, setQueueSearch] = useState("");
    const [queuePaymentFilter, setQueuePaymentFilter] = useState("all");
    const [contactSearch, setContactSearch] = useState("");
    useEffect(() => {
        if (!selectedServiceId && services.length > 0)
            setSelectedServiceId(services[0].id);
    }, [selectedServiceId, services]);
    useEffect(() => {
        const selected = services.find((service) => service.id === selectedServiceId);
        if (selected) {
            setEditingService({
                ...selected,
                image_url: selected.image_url || "",
                form_schema: [...selected.form_schema],
                required_documents: [...selected.required_documents],
            });
        }
    }, [selectedServiceId, services]);
    useEffect(() => {
        const loadUsers = async () => {
            if (!isSupabaseConfigured || !supabase || status !== "authenticated" || !isAdmin)
                return;
            setLoadingUsers(true);
            const { data, error } = await supabase.from("user_profiles").select("*").order("created_at", { ascending: false });
            if (error)
                console.error("Failed to load user profiles:", error);
            else
                setUsers((data ?? []).map(normalizeUserProfile));
            setLoadingUsers(false);
        };
        const loadContactRequests = async () => {
            if (!isSupabaseConfigured || !supabase || status !== "authenticated" || !isAdmin)
                return;
            setLoadingContacts(true);
            const { data, error } = await supabase.from("contact_requests").select("*").order("created_at", { ascending: false }).limit(100);
            if (error)
                console.error("Failed to load contact requests:", error);
            else
                setContactRequests(data ?? []);
            setLoadingContacts(false);
        };
        void Promise.all([loadUsers(), loadContactRequests()]);
    }, [status, isAdmin]);
    const serviceOptions = useMemo(() => services.map((service) => ({ id: service.id, label: `${service.title}${service.active ? "" : " (Inactive)"}` })), [services]);
    const documentEntries = useMemo(() => (applications.flatMap((app) => (app.submitted_documents ?? []).map((documentItem, index) => ({
        id: `${app.id}-${documentItem.path || documentItem.url || documentItem.name}-${index}`,
        app,
        index,
        documentItem,
    })))), [applications]);
    const filteredDocumentEntries = useMemo(() => {
        const key = documentSearch.trim().toLowerCase();
        if (!key)
            return documentEntries;
        return documentEntries.filter(({ app, documentItem }) => `${app.user_name} ${app.user_email ?? ""} ${app.code} ${documentItem.name}`.toLowerCase().includes(key));
    }, [documentEntries, documentSearch]);
    const documentsByUser = useMemo(() => {
        const grouped = new Map();
        filteredDocumentEntries.forEach((entry) => {
            const groupKey = entry.app.user_id || entry.app.user_email || entry.app.user_name;
            const list = grouped.get(groupKey) ?? [];
            list.push(entry);
            grouped.set(groupKey, list);
        });
        return Array.from(grouped.entries()).map(([key, items]) => ({ key, items }));
    }, [filteredDocumentEntries]);
    const filteredQueue = useMemo(() => {
        const key = queueSearch.trim().toLowerCase();
        return applications.filter((app) => {
            const matchesSearch = !key || `${app.code} ${app.user_name} ${app.user_email ?? ""} ${app.service_name}`.toLowerCase().includes(key);
            const matchesPayment = queuePaymentFilter === "all" || normalizePaymentStatus(app.payment_status) === queuePaymentFilter;
            return matchesSearch && matchesPayment;
        });
    }, [applications, queuePaymentFilter, queueSearch]);
    const filteredContactRequests = useMemo(() => {
        const key = contactSearch.trim().toLowerCase();
        if (!key)
            return contactRequests;
        return contactRequests.filter((request) => `${request.name} ${request.email ?? ""} ${request.phone} ${request.message}`.toLowerCase().includes(key));
    }, [contactRequests, contactSearch]);
    if (status === "unauthenticated")
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: "/admin" } });
    if (status === "loading")
        return null;
    if (!isAdmin)
        return _jsx(Navigate, { to: "/dashboard", replace: true });
    const saveService = async () => {
        if (!editingService)
            return;
        if (!editingService.title.trim() || !editingService.description.trim()) {
            toast.error("Service title and description are required.");
            return;
        }
        if (!Number.isInteger(editingService.fee_amount) || editingService.fee_amount < 0) {
            toast.error("Charge amount must be a whole number (e.g. 100, 250).");
            return;
        }
        setSavingService(true);
        try {
            await upsertService({
                ...editingService,
                required_documents: editingService.required_documents.filter(Boolean),
            });
            toast.success("Service updated.");
            setSelectedServiceId(editingService.id);
        }
        catch (error) {
            if (error instanceof Error && error.message === "SERVICE_FEE_INVALID") {
                toast.error("Charge amount must be a whole number (e.g. 100, 250).");
            }
            else {
                toast.error("Failed to update service.");
            }
        }
        finally {
            setSavingService(false);
        }
    };
    const saveUser = async (profile) => {
        if (!isSupabaseConfigured || !supabase)
            return;
        setSavingUserId(profile.id);
        const payload = {
            email: profile.email.trim().toLowerCase(),
            full_name: profile.full_name.trim() || profile.email,
            phone: profile.phone?.trim() || null,
            role: profile.role,
            status: profile.status,
            suspended_at: profile.status === "suspended" ? (profile.suspended_at ?? new Date().toISOString()) : null,
        };
        const { data, error } = await supabase.from("user_profiles").update(payload).eq("id", profile.id).select("*").single();
        if (error || !data) {
            toast.error("Failed to update user.");
            setSavingUserId("");
            return;
        }
        setUsers((prev) => prev.map((item) => (item.id === profile.id ? normalizeUserProfile(data) : item)));
        toast.success("User updated.");
        setSavingUserId("");
    };
    const getDocumentUrl = async (documentItem) => {
        if (documentItem.url)
            return documentItem.url;
        if (!documentItem.path) {
            toast.error("Document path is missing.");
            return null;
        }
        if (!supabase) {
            toast.error("Storage is not configured.");
            return null;
        }
        const { data, error } = await supabase.storage.from("application-documents").createSignedUrl(documentItem.path, 300);
        if (error || !data?.signedUrl) {
            toast.error("Unable to access document.");
            return null;
        }
        return data.signedUrl;
    };
    const openDocument = async (documentItem, mode) => {
        const url = await getDocumentUrl(documentItem);
        if (!url)
            return;
        if (mode === "download") {
            const link = document.createElement("a");
            link.href = url;
            link.download = documentItem.name;
            link.rel = "noopener noreferrer";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            return;
        }
        window.open(url, "_blank", "noopener,noreferrer");
    };
    const updateContactStatus = async (request, nextStatus) => {
        if (!supabase)
            return;
        setUpdatingContactId(request.id);
        const { data, error } = await supabase
            .from("contact_requests")
            .update({ status: nextStatus })
            .eq("id", request.id)
            .select("*")
            .single();
        if (error || !data) {
            toast.error("Failed to update contact request.");
            setUpdatingContactId("");
            return;
        }
        setContactRequests((prev) => prev.map((item) => (item.id === data.id ? data : item)));
        toast.success("Contact request updated.");
        setUpdatingContactId("");
    };
    return (_jsxs("div", { className: "min-h-screen flex flex-col bg-background", children: [_jsx(Header, {}), _jsxs("main", { className: "flex-1", children: [_jsx("section", { className: "hero-bg border-b border-border", children: _jsxs("div", { className: "container-rural py-10 sm:py-14", children: [_jsx("div", { className: "heading-eyebrow mb-3", children: t("nav_admin") }), _jsx("h1", { className: "text-3xl sm:text-4xl font-extrabold mb-2", children: t("admin_title") }), _jsx("p", { className: "text-muted-foreground", children: t("admin_sub") })] }) }), _jsx("section", { className: "section-pad", children: _jsxs("div", { className: "container-rural grid lg:grid-cols-[260px,1fr] gap-5", children: [_jsx("aside", { className: "card-soft p-3 h-fit lg:sticky lg:top-24", children: _jsx("nav", { className: "space-y-1", children: SECTIONS.map((section) => {
                                            const Icon = section.icon;
                                            return (_jsxs("button", { type: "button", onClick: () => setActiveSection(section.id), className: `w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors ${activeSection === section.id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`, children: [_jsx(Icon, { className: "h-4 w-4" }), section.label] }, section.id));
                                        }) }) }), _jsxs("div", { className: "space-y-5 min-w-0", children: [activeSection === "overview" && (_jsxs("div", { className: "grid sm:grid-cols-2 xl:grid-cols-4 gap-4", children: [_jsx(StatCard, { label: "Total services", value: String(services.length), sub: `${services.filter((item) => item.active).length} active` }), _jsx(StatCard, { label: "Applications", value: String(applications.length), sub: `${documentEntries.length} documents` }), _jsx(StatCard, { label: "Users", value: String(users.length), sub: loadingUsers ? "Loading..." : "Managed users" }), _jsx(StatCard, { label: "Contact requests", value: String(contactRequests.length), sub: `${contactRequests.filter((item) => item.status !== "replied" && item.status !== "resolved").length} open` })] })), activeSection === "services" && (_jsxs("div", { className: "card-soft p-5 space-y-4", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3", children: [_jsx("h2", { className: "font-bold text-xl", children: "Service Management" }), _jsx(Button, { type: "button", variant: "outline", onClick: () => {
                                                                const draft = createServiceDraft();
                                                                setSelectedServiceId(draft.id);
                                                                setEditingService(draft);
                                                            }, children: "Add service" })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "service-select", children: "Select service" }), _jsx("select", { id: "service-select", value: selectedServiceId, onChange: (e) => setSelectedServiceId(e.target.value), className: "w-full rounded-xl border border-border bg-background h-10 px-3 text-sm mt-1.5", children: serviceOptions.map((option) => (_jsx("option", { value: option.id, children: option.label }, option.id))) })] }), editingService && (_jsxs("div", { className: "grid md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx(Label, { htmlFor: "service-id", children: "Service ID (route key)" }), _jsx(Input, { id: "service-id", value: editingService.id, onChange: (e) => setEditingService((prev) => prev ? { ...prev, id: e.target.value } : prev), className: "mt-1.5" })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "service-category", children: "Category" }), _jsxs("select", { id: "service-category", value: editingService.category, onChange: (e) => setEditingService((prev) => prev ? { ...prev, category: e.target.value } : prev), className: "w-full rounded-xl border border-border bg-background h-10 px-3 text-sm mt-1.5", children: [_jsx("option", { value: "gov", children: "Government" }), _jsx("option", { value: "farm", children: "Farming" }), _jsx("option", { value: "online", children: "Online" })] })] }), _jsxs("div", { className: "md:col-span-2", children: [_jsx(Label, { htmlFor: "service-title", children: "Title" }), _jsx(Input, { id: "service-title", value: editingService.title, onChange: (e) => setEditingService((prev) => prev ? { ...prev, title: e.target.value } : prev), className: "mt-1.5" })] }), _jsxs("div", { className: "md:col-span-2", children: [_jsx(Label, { htmlFor: "service-description", children: "Description" }), _jsx(Input, { id: "service-description", value: editingService.description, onChange: (e) => setEditingService((prev) => prev ? { ...prev, description: e.target.value } : prev), className: "mt-1.5" })] }), _jsxs("div", { className: "md:col-span-2", children: [_jsx(Label, { htmlFor: "service-details", children: "Detailed content" }), _jsx(Textarea, { id: "service-details", value: editingService.details || "", onChange: (e) => setEditingService((prev) => prev ? { ...prev, details: e.target.value } : prev), className: "mt-1.5" })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "service-fee", children: "Charge amount" }), _jsx(Input, { id: "service-fee", type: "number", min: 0, step: 1, value: editingService.fee_amount, onChange: (e) => {
                                                                        const rawValue = e.target.value;
                                                                        if (rawValue.includes("."))
                                                                            return;
                                                                        const nextValue = Number(rawValue || 0);
                                                                        if (!Number.isFinite(nextValue))
                                                                            return;
                                                                        setEditingService((prev) => prev ? { ...prev, fee_amount: Math.max(0, nextValue) } : prev);
                                                                    }, className: "mt-1.5" })] }), _jsxs("div", { children: [_jsx(Label, { htmlFor: "service-payment", children: "Payment readiness" }), _jsxs("select", { id: "service-payment", value: editingService.payment_provider, onChange: (e) => setEditingService((prev) => prev ? { ...prev, payment_provider: e.target.value } : prev), className: "w-full rounded-xl border border-border bg-background h-10 px-3 text-sm mt-1.5", children: [_jsx("option", { value: "none", children: "No payment required" }), _jsx("option", { value: "manual_qr", children: "Manual QR payment" }), _jsx("option", { value: "stripe", children: "Stripe (legacy)" }), _jsx("option", { value: "razorpay", children: "Razorpay (legacy)" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "service-qr-upload", children: "Payment QR image" }), _jsx(Input, { id: "service-qr-upload", type: "file", accept: "image/*", onChange: async (e) => {
                                                                        const input = e.currentTarget;
                                                                        const file = input.files?.[0];
                                                                        if (!file)
                                                                            return;
                                                                        if (!file.type.startsWith("image/")) {
                                                                            toast.error("Please upload an image file for payment QR.");
                                                                            input.value = "";
                                                                            return;
                                                                        }
                                                                        try {
                                                                            const dataUrl = await fileToDataUrl(file);
                                                                            setEditingService((prev) => prev ? { ...prev, payment_qr_image_url: dataUrl } : prev);
                                                                        }
                                                                        catch {
                                                                            toast.error("Failed to read selected QR image.");
                                                                        }
                                                                        finally {
                                                                            input.value = "";
                                                                        }
                                                                    }, className: "mt-1.5" }), editingService.payment_qr_image_url && (_jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "rounded-lg overflow-hidden border border-border bg-background max-w-xs", children: _jsx("img", { src: editingService.payment_qr_image_url, alt: `${editingService.title || "Service"} payment QR preview`, className: "w-full h-auto object-contain", loading: "lazy" }) }), _jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: () => setEditingService((prev) => prev ? { ...prev, payment_qr_image_url: "" } : prev), children: "Remove QR image" })] }))] }), _jsxs("div", { className: "md:col-span-2", children: [_jsx(Label, { htmlFor: "service-fee-note", children: "Fee note" }), _jsx(Input, { id: "service-fee-note", value: editingService.fee_note || "", onChange: (e) => setEditingService((prev) => prev ? { ...prev, fee_note: e.target.value } : prev), className: "mt-1.5" })] }), _jsxs("div", { className: "md:col-span-2", children: [_jsx(Label, { htmlFor: "service-docs", children: "Required documents (one per line)" }), _jsx(Textarea, { id: "service-docs", className: "mt-1.5 min-h-28", value: editingService.required_documents.join("\n"), onChange: (e) => setEditingService((prev) => prev
                                                                        ? {
                                                                            ...prev,
                                                                            required_documents: e.target.value.split(/\r?\n/),
                                                                        }
                                                                        : prev), placeholder: "Aadhaar Card\nPAN Card\nBirth Certificate" })] }), _jsxs("div", { className: "md:col-span-2 space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx(Label, { children: "Application form fields" }), _jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: () => setEditingService((prev) => prev ? { ...prev, form_schema: [...prev.form_schema, { id: crypto.randomUUID(), key: `field_${prev.form_schema.length + 1}`, label: "New field", type: "text", required: false }] } : prev), children: "Add field" })] }), editingService.form_schema.map((field, index) => (_jsxs("div", { className: "border border-border rounded-xl p-3 grid sm:grid-cols-4 gap-2 items-end", children: [_jsxs("div", { className: "sm:col-span-2", children: [_jsx(Label, { children: "Label" }), _jsx(Input, { value: field.label, onChange: (e) => setEditingService((prev) => prev ? { ...prev, form_schema: prev.form_schema.map((item, i) => i === index ? { ...item, label: e.target.value } : item) } : prev), className: "mt-1.5" })] }), _jsxs("div", { children: [_jsx(Label, { children: "Type" }), _jsxs("select", { value: field.type, onChange: (e) => setEditingService((prev) => prev ? { ...prev, form_schema: prev.form_schema.map((item, i) => i === index ? { ...item, type: e.target.value } : item) } : prev), className: "w-full rounded-xl border border-border bg-background h-10 px-3 text-sm mt-1.5", children: [_jsx("option", { value: "text", children: "Text" }), _jsx("option", { value: "number", children: "Number" }), _jsx("option", { value: "date", children: "Date" }), _jsx("option", { value: "textarea", children: "Textarea" }), _jsx("option", { value: "select", children: "Select" }), _jsx("option", { value: "file", children: "File Upload" }), _jsx("option", { value: "checkbox", children: "Checkbox" }), _jsx("option", { value: "radio", children: "Radio" })] })] }), (field.type === "select" || field.type === "radio") && (_jsxs("div", { className: "sm:col-span-2", children: [_jsx(Label, { children: "Options (one per line)" }), _jsx(Textarea, { value: (field.options ?? []).join("\n"), onChange: (e) => setEditingService((prev) => prev
                                                                                        ? {
                                                                                            ...prev,
                                                                                            form_schema: prev.form_schema.map((item, i) => i === index
                                                                                                ? { ...item, options: e.target.value.split("\n").map((option) => option.trim()).filter(Boolean) }
                                                                                                : item),
                                                                                        }
                                                                                        : prev), className: "mt-1.5" })] })), _jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("label", { className: "text-sm inline-flex items-center gap-1", children: [_jsx("input", { type: "checkbox", checked: field.required, onChange: (e) => setEditingService((prev) => prev ? { ...prev, form_schema: prev.form_schema.map((item, i) => i === index ? { ...item, required: e.target.checked } : item) } : prev) }), "Required"] }), _jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => setEditingService((prev) => prev ? { ...prev, form_schema: prev.form_schema.filter((item) => item.id !== field.id) } : prev), children: "Remove" })] })] }, field.id)))] }), _jsxs("div", { className: "md:col-span-2 flex flex-wrap gap-2", children: [_jsx(Button, { onClick: saveService, disabled: savingService, children: savingService ? "Saving..." : "Save service" }), _jsx(Button, { type: "button", variant: "outline", onClick: async () => { try {
                                                                        await setServiceActive(editingService.id, !editingService.active);
                                                                        toast.success(editingService.active ? "Service deactivated." : "Service activated.");
                                                                    }
                                                                    catch {
                                                                        toast.error("Failed to update service status.");
                                                                    } }, children: editingService.active ? "Deactivate" : "Activate" }), _jsx(Button, { type: "button", variant: "destructive", onClick: async () => {
                                                                        if (!window.confirm(`Delete service "${editingService.title}"?`))
                                                                            return;
                                                                        try {
                                                                            await deleteService(editingService.id);
                                                                            toast.success("Service deleted.");
                                                                            const next = services.find((item) => item.id !== editingService.id);
                                                                            setSelectedServiceId(next?.id ?? "");
                                                                            setEditingService(next ?? null);
                                                                        }
                                                                        catch {
                                                                            toast.error("Failed to delete service.");
                                                                        }
                                                                    }, children: "Delete service" })] })] }))] })), activeSection === "users" && (_jsxs("div", { className: "card-soft p-5 space-y-4", children: [_jsx("h2", { className: "font-bold text-xl", children: "User Management" }), !isSupabaseConfigured ? (_jsx("div", { className: "text-sm text-muted-foreground", children: "User management is available when Supabase is configured." })) : loadingUsers ? (_jsx("div", { className: "text-sm text-muted-foreground", children: "Loading users..." })) : users.length === 0 ? (_jsx("div", { className: "text-sm text-muted-foreground", children: "No users found." })) : (_jsx("div", { className: "space-y-3", children: users.map((profile) => (_jsxs("div", { className: "rounded-xl border border-border p-4 grid lg:grid-cols-5 gap-3", children: [_jsxs("div", { className: "lg:col-span-2 space-y-1", children: [_jsx(Label, { children: "Name" }), _jsx(Input, { value: profile.full_name, onChange: (e) => setUsers((prev) => prev.map((u) => (u.id === profile.id ? { ...u, full_name: e.target.value } : u))) }), _jsx(Input, { value: profile.email, onChange: (e) => setUsers((prev) => prev.map((u) => (u.id === profile.id ? { ...u, email: e.target.value } : u))) })] }), _jsxs("div", { children: [_jsx(Label, { children: "Phone" }), _jsx(Input, { value: profile.phone ?? "", onChange: (e) => setUsers((prev) => prev.map((u) => (u.id === profile.id ? { ...u, phone: e.target.value } : u))) })] }), _jsxs("div", { children: [_jsx(Label, { children: "Role" }), _jsxs("select", { className: "w-full rounded-xl border border-border bg-background h-10 px-3 text-sm mt-1.5", value: profile.role, onChange: (e) => setUsers((prev) => prev.map((u) => (u.id === profile.id ? { ...u, role: e.target.value } : u))), children: [_jsx("option", { value: "citizen", children: "Citizen" }), _jsx("option", { value: "admin", children: "Admin" })] })] }), _jsxs("div", { children: [_jsx(Label, { children: "Status" }), _jsxs("select", { className: "w-full rounded-xl border border-border bg-background h-10 px-3 text-sm mt-1.5", value: profile.status, onChange: (e) => setUsers((prev) => prev.map((u) => (u.id === profile.id ? { ...u, status: e.target.value } : u))), children: [_jsx("option", { value: "active", children: "Active" }), _jsx("option", { value: "suspended", children: "Suspended" })] })] }), _jsx("div", { className: "lg:col-span-5", children: _jsx(Button, { type: "button", variant: "outline", onClick: () => void saveUser(profile), disabled: savingUserId === profile.id, children: savingUserId === profile.id ? "Saving..." : "Save user" }) })] }, profile.id))) }))] })), activeSection === "documents" && (_jsxs("div", { className: "card-soft p-5 space-y-4", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3", children: [_jsx("h2", { className: "font-bold text-xl", children: "Document Management" }), _jsxs("div", { className: "relative w-full sm:w-72", children: [_jsx(Search, { className: "h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" }), _jsx(Input, { value: documentSearch, onChange: (e) => setDocumentSearch(e.target.value), placeholder: "Search user, code, or document", className: "pl-9" })] })] }), filteredDocumentEntries.length === 0 ? (_jsx("div", { className: "text-sm text-muted-foreground", children: "No uploaded documents found." })) : (_jsx("div", { className: "space-y-3", children: documentsByUser.map(({ key, items }) => (_jsxs("div", { className: "rounded-xl border border-border p-4 space-y-3", children: [_jsxs("div", { className: "font-semibold text-sm", children: [items[0]?.app.user_name, _jsx("span", { className: "text-xs text-muted-foreground ml-2", children: items[0]?.app.user_email || "No email" })] }), items.map(({ id, app, documentItem, index }) => (_jsxs("div", { className: "rounded-lg border border-border p-3 space-y-2", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("div", { className: "font-semibold", children: documentItem.name }), _jsxs("div", { className: "text-xs text-muted-foreground", children: [detectDocumentType(documentItem.name), " \u2022 ", formatDocumentSize(documentItem.size)] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs(Button, { size: "sm", variant: "outline", onClick: () => void openDocument(documentItem, "preview"), children: [_jsx(Eye, { className: "h-4 w-4 mr-1" }), "Preview"] }), _jsxs(Button, { size: "sm", variant: "outline", onClick: () => void openDocument(documentItem, "download"), children: [_jsx(Download, { className: "h-4 w-4 mr-1" }), "Download"] }), _jsxs(Button, { size: "sm", variant: "destructive", onClick: async () => {
                                                                                            if (!window.confirm(`Delete document "${documentItem.name}"?`))
                                                                                                return;
                                                                                            try {
                                                                                                await deleteApplicationDocument(app.id, index);
                                                                                                toast.success("Document deleted.");
                                                                                            }
                                                                                            catch {
                                                                                                toast.error("Failed to delete document.");
                                                                                            }
                                                                                        }, children: [_jsx(Trash2, { className: "h-4 w-4 mr-1" }), "Delete"] })] })] }), _jsxs("div", { className: "text-xs text-muted-foreground", children: ["Application: ", _jsx("span", { className: "font-medium text-foreground", children: app.code }), " \u2022 Service: ", _jsx("span", { className: "font-medium text-foreground", children: app.service_name })] })] }, id)))] }, key))) }))] })), activeSection === "queue" && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3", children: [_jsx("h2", { className: "font-bold text-xl", children: "Application Queue" }), _jsxs("div", { className: "flex flex-col sm:flex-row gap-2", children: [_jsxs("div", { className: "relative", children: [_jsx(Search, { className: "h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" }), _jsx(Input, { value: queueSearch, onChange: (e) => setQueueSearch(e.target.value), placeholder: "Search applications", className: "pl-9 sm:w-64" })] }), _jsxs("select", { value: queuePaymentFilter, onChange: (e) => setQueuePaymentFilter(e.target.value), className: "rounded-xl border border-border bg-background h-10 px-3 text-sm", children: [_jsx("option", { value: "all", children: "All payments" }), _jsx("option", { value: "pending", children: "Pending" }), _jsx("option", { value: "verified", children: "Verified" }), _jsx("option", { value: "rejected", children: "Rejected" })] })] })] }), filteredQueue.length === 0 ? (_jsx("div", { className: "card-soft p-5 text-sm text-muted-foreground", children: "No applications match current filters." })) : filteredQueue.map((app) => (_jsx("div", { className: "card-soft p-5", children: _jsxs("div", { className: "grid lg:grid-cols-6 gap-3 items-end", children: [_jsxs("div", { children: [_jsx("div", { className: "text-xs uppercase tracking-wider text-muted-foreground font-semibold", children: t("track_label") }), _jsx("div", { className: "font-bold", children: app.code })] }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-muted-foreground", children: t("admin_user") }), _jsx("div", { className: "font-semibold", children: app.user_name }), app.user_email && _jsx("div", { className: "text-xs text-muted-foreground", children: app.user_email })] }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-muted-foreground", children: t("dashboard_service") }), _jsx("div", { className: "font-semibold", children: app.service_name }), _jsxs("div", { className: "text-xs text-muted-foreground mt-1", children: ["Payment: ", formatPaymentStatus(app.payment_status), " ", app.amount ? `• ₹${app.amount.toFixed(2)}` : "", " ", app.transaction_id ? `• ${app.transaction_id}` : ""] })] }), _jsxs("div", { children: [_jsx("div", { className: "text-xs text-muted-foreground mb-1", children: t("admin_current_status") }), _jsx(StatusBadge, { status: app.status })] }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-muted-foreground block mb-1", children: t("admin_update_status") }), _jsx("select", { value: app.status, onChange: async (e) => { try {
                                                                            await updateApplicationStatus(app.id, e.target.value);
                                                                            toast.success(t("admin_status_updated"));
                                                                        }
                                                                        catch {
                                                                            toast.error(t("admin_status_update_failed"));
                                                                        } }, className: "w-full rounded-xl border border-border bg-background h-10 px-3 text-sm", children: STATUS_FLOW.map((statusValue) => (_jsx("option", { value: statusValue, children: t(STATUS_LABEL_KEYS[statusValue]) }, statusValue))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-xs text-muted-foreground block", children: "Payment status" }), _jsxs("select", { value: normalizePaymentStatus(app.payment_status), onChange: async (e) => {
                                                                            try {
                                                                                await updateApplicationPaymentStatus(app.id, e.target.value, app.payment_reference, app.transaction_id);
                                                                                toast.success("Payment status updated.");
                                                                            }
                                                                            catch {
                                                                                toast.error("Failed to update payment status.");
                                                                            }
                                                                        }, className: "w-full rounded-xl border border-border bg-background h-10 px-3 text-sm", children: [_jsx("option", { value: "pending", children: "Pending" }), _jsx("option", { value: "verified", children: "Verified" }), _jsx("option", { value: "rejected", children: "Rejected" })] }), _jsxs(Button, { size: "sm", variant: "destructive", className: "w-full", onClick: async () => {
                                                                            if (!window.confirm(`Delete application ${app.code}?`))
                                                                                return;
                                                                            try {
                                                                                await deleteApplication(app.id);
                                                                                toast.success("Application deleted.");
                                                                            }
                                                                            catch {
                                                                                toast.error("Failed to delete application.");
                                                                            }
                                                                        }, children: [_jsx(Trash2, { className: "h-4 w-4 mr-1" }), "Delete"] })] })] }) }, app.id)))] })), activeSection === "contacts" && (_jsxs("div", { className: "card-soft p-5 space-y-4", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3", children: [_jsx("h2", { className: "font-bold text-xl", children: "Contact Requests" }), _jsxs("div", { className: "relative w-full sm:w-72", children: [_jsx(Search, { className: "h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" }), _jsx(Input, { value: contactSearch, onChange: (e) => setContactSearch(e.target.value), placeholder: "Search contact requests", className: "pl-9" })] })] }), !isSupabaseConfigured ? (_jsx("div", { className: "text-sm text-muted-foreground", children: "Supabase is required to view contact requests." })) : loadingContacts ? (_jsx("div", { className: "text-sm text-muted-foreground", children: "Loading contact requests..." })) : filteredContactRequests.length === 0 ? (_jsx("div", { className: "text-sm text-muted-foreground", children: "No contact requests received yet." })) : (_jsx("div", { className: "space-y-3", children: filteredContactRequests.map((request) => (_jsxs("div", { className: "rounded-xl border border-border p-4 space-y-2", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("div", { className: "font-semibold", children: request.name }), _jsxs("div", { className: "text-xs text-muted-foreground", children: [request.email, " \u2022 ", request.phone] })] }), _jsxs("select", { className: "rounded-lg border border-border bg-background h-9 px-2 text-sm", value: request.status, disabled: updatingContactId === request.id, onChange: (e) => void updateContactStatus(request, e.target.value), children: [_jsx("option", { value: "new", children: "New" }), _jsx("option", { value: "read", children: "Read" }), _jsx("option", { value: "replied", children: "Replied" }), _jsx("option", { value: "in_progress", children: "In Progress (legacy)" }), _jsx("option", { value: "resolved", children: "Resolved (legacy)" })] })] }), _jsx("p", { className: "text-sm text-muted-foreground whitespace-pre-wrap", children: request.message }), _jsxs("div", { className: "text-xs text-muted-foreground", children: ["Received: ", new Date(request.created_at).toLocaleString()] })] }, request.id))) }))] }))] })] }) })] }), _jsx(Footer, {})] }));
};
export default AdminPage;
function normalizeUserProfile(row) {
    return {
        id: row.id,
        email: row.email,
        full_name: row.full_name,
        phone: row.phone ?? undefined,
        role: row.role,
        status: row.status,
        suspended_at: row.suspended_at ?? undefined,
        created_at: row.created_at,
        updated_at: row.updated_at,
    };
}
function detectDocumentType(name) {
    const ext = name.split(".").pop()?.toLowerCase();
    if (!ext)
        return "Unknown";
    if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext))
        return "Image";
    if (ext === "pdf")
        return "PDF";
    if (["doc", "docx", "rtf"].includes(ext))
        return "Document";
    return ext.toUpperCase();
}
function formatDocumentSize(size) {
    if (!Number.isFinite(size) || !size || size <= 0)
        return "Unknown size";
    return `${(size / 1024).toFixed(1)} KB`;
}
function normalizePaymentStatus(status) {
    if (status === "verified" || status === "rejected" || status === "pending")
        return status;
    if (status === "paid")
        return "verified";
    return "pending";
}
function formatPaymentStatus(status) {
    const normalized = normalizePaymentStatus(status);
    if (normalized === "verified")
        return "Verified";
    if (normalized === "rejected")
        return "Rejected";
    return "Pending";
}
function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
                return;
            }
            reject(new Error("INVALID_FILE_DATA"));
        };
        reader.onerror = () => reject(new Error("FILE_READ_FAILED"));
        reader.readAsDataURL(file);
    });
}
function StatCard({ label, value, sub }) {
    return (_jsxs("div", { className: "card-soft p-5", children: [_jsx("div", { className: "text-xs uppercase tracking-wide text-muted-foreground", children: label }), _jsx("div", { className: "text-2xl font-extrabold mt-1", children: value }), _jsx("div", { className: "text-xs text-muted-foreground mt-1", children: sub })] }));
}
