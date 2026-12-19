import { Link } from "react-router-dom";
import { useLang } from "@/i18n/LanguageContext";

export function Hero() {
  const { t } = useLang();

  return (
    <section className="hero-shell">
      <div className="container py-5 py-lg-6">
        <div className="hero-content py-4 py-lg-5">
          <div className="eyebrow mb-4">
            <i className="bi bi-shield-check"></i>
            {t("hero_eyebrow")}
          </div>
          <h1 className="hero-title fw-bold mb-4">{t("hero_title")}</h1>
          <p className="lead text-secondary mb-4" style={{ maxWidth: "680px" }}>
            {t("hero_sub")}
          </p>
          <div className="d-flex flex-wrap gap-3">
            <Link className="btn btn-primary btn-lg rounded-pill px-4" to="/services">
              {t("cta_apply")}
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>
            <Link className="btn btn-outline-primary btn-lg rounded-pill px-4" to="/track">
              <i className="bi bi-search me-2"></i>
              {t("cta_track")}
            </Link>
            <Link className="btn btn-light btn-lg rounded-pill px-4 border" to="/contact">
              <i className="bi bi-telephone me-2"></i>
              {t("cta_contact")}
            </Link>
          </div>

          <div className="row g-3 mt-4" style={{ maxWidth: "820px" }}>
            {[
              ["bi-person-check", "trust_1"],
              ["bi-stars", "trust_2"],
              ["bi-translate", "trust_3"],
            ].map(([icon, key]) => (
              <div className="col-md-4" key={key}>
                <div className="feature-card d-flex align-items-center gap-3 p-3 h-100">
                  <span className="icon-box">
                    <i className={`bi ${icon}`}></i>
                  </span>
                  <span className="small fw-semibold">{t(key)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
