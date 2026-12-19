import { jsx as _jsx } from "react/jsx-runtime";
import { useLang } from "@/i18n/LanguageContext";
const STATUS_STYLES = {
    submitted: "bg-muted text-muted-foreground border-border",
    received: "bg-info/15 text-info border-info/35",
    processing: "bg-warning/20 text-warning border-warning/35",
    ready: "bg-success/20 text-success border-success/35",
    completed: "bg-success/25 text-success border-success/40",
};
const STATUS_LABEL_KEYS = {
    submitted: "status_submitted",
    received: "status_received",
    processing: "status_processing",
    ready: "status_ready",
    completed: "status_completed",
};
export function StatusBadge({ status }) {
    const { t } = useLang();
    return (_jsx("span", { className: `inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`, children: t(STATUS_LABEL_KEYS[status]) }));
}
