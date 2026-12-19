import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLang } from "@/i18n/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { BrandLogo } from "@/components/BrandLogo";
import { toast } from "sonner";

export function Header() {
  const { t } = useLang();
  const { user, status, signOut, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  const links = [
    { to: "/", label: t("nav_home"), icon: "house" },
    { to: "/services", label: t("nav_services"), icon: "grid" },
    { to: "/track", label: t("nav_track"), icon: "search" },
    { to: "/contact", label: t("nav_contact"), icon: "chat" },
  ];

  const dashboardLink =
    status === "authenticated" && user
      ? isAdmin
        ? { to: "/admin", label: t("nav_admin"), icon: "shield-lock" }
        : { to: "/dashboard", label: t("nav_dashboard"), icon: "person" }
      : null;

  const handleSignOut = async () => {
    await signOut();
    toast.success(t("nav_logout"));
  };

  return (
    <header className="navbar navbar-expand-lg sticky-top py-2">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 me-4" to="/">
          <span className="brand-mark">
            <i className="bi bi-houses-fill" aria-hidden="true"></i>
          </span>
          <span>
            <span className="d-block fw-bold text-dark lh-sm">{t("brand")}</span>
            <small className="d-none d-sm-block text-secondary">{t("brand_tag")}</small>
          </span>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <i className={`bi ${open ? "bi-x-lg" : "bi-list"}`}></i>
        </button>

        <div className={`collapse navbar-collapse ${open ? "show" : ""}`}>
          <nav className="navbar-nav mx-auto gap-lg-1">
            {[...links, ...(dashboardLink ? [dashboardLink] : [])].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `nav-link px-3 rounded-pill ${isActive ? "active fw-semibold" : ""}`
                }
              >
                <i className={`bi bi-${link.icon} me-1 d-lg-none`}></i>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">
            <LanguageSwitcher />
            <ThemeSwitcher />
            {status !== "loading" &&
              (user ? (
                <button className="btn btn-outline-primary btn-sm rounded-pill" type="button" onClick={handleSignOut}>
                  <i className="bi bi-box-arrow-right me-1"></i>
                  {t("nav_logout")}
                </button>
              ) : (
                <>
                  <Link className="btn btn-outline-primary btn-sm rounded-pill" to="/login">
                    {t("nav_login")}
                  </Link>
                  <Link className="btn btn-primary btn-sm rounded-pill px-3" to="/register">
                    {t("nav_register")}
                  </Link>
                </>
              ))}
          </div>
        </div>
      </div>
    </header>
  );
}
