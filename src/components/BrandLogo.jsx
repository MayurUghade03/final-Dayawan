import { jsx as _jsx } from "react/jsx-runtime";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
export function BrandLogo({ sizeClassName = "h-10 w-10", className, fallbackClassName, }) {
    const [loadFailed, setLoadFailed] = useState(false);
    if (loadFailed) {
        return (_jsx("div", { className: cn(sizeClassName, "rounded-xl border border-dashed border-border bg-muted flex items-center justify-center", fallbackClassName), children: _jsx(ImageIcon, { className: "h-4 w-4 text-muted-foreground" }) }));
    }
    return (_jsx("img", { src: "/logo.png", alt: "Dayawan logo", onError: () => setLoadFailed(true), className: cn(sizeClassName, "rounded-xl object-cover border border-border bg-background", className) }));
}
