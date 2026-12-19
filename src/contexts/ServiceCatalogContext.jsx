import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SERVICES } from "@/i18n/translations";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
const STORAGE_KEY = "dayawan_services_catalog";
const ServiceCatalogContext = createContext(null);
const defaultServices = SERVICES.map((service) => ({
    id: service.id,
    category: service.category,
    title: service.title.en,
    description: service.desc.en,
    details: service.long?.en ?? service.desc.en,
    image_url: undefined,
    required_documents: service.docs.map((doc) => doc.en),
    fee_amount: parseFeeAmount(service.fee?.en),
    fee_note: service.fee?.en,
    payment_provider: "none",
    payment_qr_image_url: "",
    form_schema: [],
    active: true,
}));
export function ServiceCatalogProvider({ children }) {
    const { isAdmin } = useAuth();
    const [services, setServices] = useState(() => loadServices());
    const [loadingServices, setLoadingServices] = useState(false);
    const canUseSupabase = Boolean(isSupabaseConfigured && supabase);
    const refreshServices = useCallback(async () => {
        if (!canUseSupabase || !supabase) {
            setServices(loadServices());
            return;
        }
        setLoadingServices(true);
        let query = supabase
            .from("services")
            .select("*")
            .order("id", { ascending: true });
        if (!isAdmin) {
            query = query.eq("active", true);
        }
        const { data, error } = await query;
        if (error) {
            console.error("Failed to fetch services from Supabase:", error);
            setServices(loadServices());
            setLoadingServices(false);
            return;
        }
        const normalized = (data ?? []).map(normalizeRemoteService);
        setServices(normalized);
        saveServices(normalized);
        setLoadingServices(false);
    }, [canUseSupabase, isAdmin]);
    useEffect(() => {
        void refreshServices();
    }, [refreshServices]);
    const upsertService = useCallback(async (service) => {
        const normalized = normalizeManagedService(service);
        if (!Number.isInteger(normalized.fee_amount) || normalized.fee_amount < 0) {
            throw new Error("SERVICE_FEE_INVALID");
        }
        if (canUseSupabase && supabase) {
            const payload = {
                id: normalized.id,
                category: normalized.category,
                title: normalized.title,
                description: normalized.description,
                details: normalized.details ?? null,
                image_url: normalized.image_url ?? null,
                required_documents: normalized.required_documents,
                fee_amount: normalized.fee_amount,
                fee_note: normalized.fee_note ?? null,
                payment_provider: normalized.payment_provider,
                payment_qr_image_url: normalized.payment_qr_image_url ?? null,
                form_schema: normalized.form_schema,
                active: normalized.active,
            };
            const { error } = await supabase.from("services").upsert(payload, { onConflict: "id" });
            if (error) {
                if (isLegacyServicesColumnError(error)) {
                    const { image_url, payment_qr_image_url, ...legacyPayload } = payload;
                    const { error: legacyError } = await supabase.from("services").upsert(legacyPayload, { onConflict: "id" });
                    if (legacyError) {
                        console.error("Failed to upsert service:", legacyError);
                        throw new Error("SERVICE_SAVE_FAILED");
                    }
                }
                else {
                    console.error("Failed to upsert service:", error);
                    throw new Error("SERVICE_SAVE_FAILED");
                }
            }
        }
        setServices((prev) => {
            const next = upsertById(prev, normalized);
            saveServices(next);
            return next;
        });
    }, [canUseSupabase]);
    const deleteService = useCallback(async (serviceId) => {
        const normalizedId = sanitizeServiceId(serviceId);
        if (canUseSupabase && supabase) {
            const { error } = await supabase.from("services").delete().eq("id", normalizedId);
            if (error) {
                console.error("Failed to delete service:", error);
                throw new Error("SERVICE_DELETE_FAILED");
            }
        }
        setServices((prev) => {
            const next = prev.filter((service) => service.id !== normalizedId);
            saveServices(next);
            return next;
        });
    }, [canUseSupabase]);
    const setServiceActive = useCallback(async (serviceId, active) => {
        const normalizedId = sanitizeServiceId(serviceId);
        if (canUseSupabase && supabase) {
            const { error } = await supabase
                .from("services")
                .update({ active })
                .eq("id", normalizedId);
            if (error) {
                console.error("Failed to update service active status:", error);
                throw new Error("SERVICE_ACTIVE_UPDATE_FAILED");
            }
        }
        setServices((prev) => {
            const next = prev.map((service) => (service.id === normalizedId ? { ...service, active } : service));
            saveServices(next);
            return next;
        });
    }, [canUseSupabase]);
    const getServiceById = useCallback((id) => services.find((service) => service.id === id), [services]);
    const createServiceDraft = useCallback(() => ({
        id: `service-${crypto.randomUUID()}`,
        category: "gov",
        title: "",
        description: "",
        details: "",
        image_url: "",
        required_documents: [],
        fee_amount: 0,
        fee_note: "",
        payment_provider: "none",
        payment_qr_image_url: "",
        form_schema: [],
        active: true,
    }), []);
    const value = useMemo(() => ({
        services,
        loadingServices,
        getServiceById,
        upsertService,
        deleteService,
        setServiceActive,
        createServiceDraft,
    }), [services, loadingServices, getServiceById, upsertService, deleteService, setServiceActive, createServiceDraft]);
    return _jsx(ServiceCatalogContext.Provider, { value: value, children: children });
}
export function useServiceCatalog() {
    const ctx = useContext(ServiceCatalogContext);
    if (!ctx)
        throw new Error("useServiceCatalog must be used within ServiceCatalogProvider");
    return ctx;
}
function loadServices() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        saveServices(defaultServices);
        return defaultServices;
    }
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0)
            return defaultServices;
        return parsed.map(normalizeManagedService);
    }
    catch {
        return defaultServices;
    }
}
function saveServices(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data.map(normalizeManagedService)));
}
function parseFeeAmount(value) {
    if (!value)
        return 0;
    const digits = value.replace(/[^\d.]/g, "");
    const parsed = Number(digits);
    return Number.isFinite(parsed) ? parsed : 0;
}
function normalizeManagedService(service) {
    return {
        id: sanitizeServiceId(service.id),
        category: normalizeCategory(service.category),
        title: service.title.trim() || "Untitled Service",
        description: service.description.trim() || "Service details will be updated soon.",
        details: service.details?.trim() || service.description.trim() || "Service details will be updated soon.",
        image_url: service.image_url?.trim() || "",
        required_documents: service.required_documents.map((item) => item.trim()).filter(Boolean),
        fee_amount: Number.isFinite(service.fee_amount) ? Math.max(0, service.fee_amount) : 0,
        fee_note: service.fee_note?.trim() || "",
        payment_provider: service.payment_provider,
        payment_qr_image_url: service.payment_qr_image_url?.trim() || "",
        form_schema: service.form_schema.map(normalizeFormField),
        active: service.active !== false,
    };
}
function normalizeFormField(field) {
    return {
        id: field.id || crypto.randomUUID(),
        key: field.key.trim() || field.id || `field_${crypto.randomUUID().replace(/-/g, "")}`,
        label: field.label.trim() || "Additional detail",
        type: field.type,
        options: Array.isArray(field.options) ? field.options.map((item) => item.trim()).filter(Boolean) : [],
        required: Boolean(field.required),
    };
}
function sanitizeServiceId(id) {
    const normalized = id.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    return normalized || `service-${crypto.randomUUID()}`;
}
function normalizeCategory(category) {
    if (category === "farm" || category === "online")
        return category;
    return "gov";
}
function upsertById(list, next) {
    const existingIndex = list.findIndex((item) => item.id === next.id);
    if (existingIndex === -1)
        return [next, ...list];
    return list.map((item, index) => (index === existingIndex ? next : item));
}
function normalizeRemoteService(row) {
    const safeFormSchema = Array.isArray(row.form_schema) ? row.form_schema : [];
    const safeDocuments = Array.isArray(row.required_documents) ? row.required_documents : [];
    return normalizeManagedService({
        id: row.id,
        category: row.category,
        title: row.title,
        description: row.description,
        details: row.details ?? undefined,
        image_url: row.image_url ?? undefined,
        required_documents: safeDocuments,
        fee_amount: Number(row.fee_amount ?? 0),
        fee_note: row.fee_note ?? undefined,
        payment_provider: row.payment_provider,
        payment_qr_image_url: row.payment_qr_image_url ?? undefined,
        form_schema: safeFormSchema
            .filter((field) => Boolean(field && typeof field === "object"))
            .map((field) => normalizeFormField(field)),
        active: row.active,
    });
}
function isLegacyServicesColumnError(error) {
    if (error.code !== "PGRST204")
        return false;
    const message = error.message?.toLowerCase() ?? "";
    return message.includes("image_url") || message.includes("payment_qr_image_url");
}
