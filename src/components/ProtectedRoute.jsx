import { jsx as _jsx } from "react/jsx-runtime";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
export function ProtectedRoute({ children }) {
    const { status, user } = useAuth();
    const location = useLocation();
    if (status === "loading")
        return null;
    const target = `${location.pathname}${location.search}${location.hash}`;
    if (status !== "authenticated" || !user) {
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: target } });
    }
    if (!user.email_confirmed_at) {
        return _jsx(Navigate, { to: "/verify-email", replace: true, state: { email: user.email, from: target } });
    }
    return children;
}
