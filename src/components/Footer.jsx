import { Link } from "react-router-dom";
import { useLang } from "@/i18n/LanguageContext";

export function Footer() {
  const { t } = useLang();

  return (
    <footer className="footer-dark pt-5">
      <div className="container pb-4">
        <div className="row g-4">
          <div className="col-12 col-lg-5">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="brand-mark">
                <i className="bi bi-houses-fill"></i>
              </span>
              <div>
                <div className="fw-bold text-white">{t("brand")}</div>
                <small className="text-white-50">{t("brand_tag")}</small>
              </div>
            </div>
            <p className="text-white-50 small mb-0" style={{ maxWidth: "420px" }}>
              {t("hero_sub")}
            </p>
          </div>
          <div className="col-6 col-lg-3">
            <h3 className="h6 fw-bold text-white mb-3">{t("quick_links")}</h3>
            <ul className="list-unstyled d-grid gap-2 small">
              <li><Link to="/services">{t("nav_services")}</Link></li>
              <li><Link to="/track">{t("nav_track")}</Link></li>
              <li><Link to="/faq">{t("nav_faq")}</Link></li>
              <li><Link to="/contact">{t("nav_contact")}</Link></li>
            </ul>
          </div>
          <div className="col-12 col-md-6 col-lg-4">
            <h3 className="h6 fw-bold text-white mb-3">{t("nav_contact")}</h3>
            <ul className="list-unstyled d-grid gap-2 small text-white-50">
              <li><i className="bi bi-telephone me-2"></i>+91 72649 53363</li>
              <li><i className="bi bi-envelope me-2"></i>mangeshnikas210@gmail.com</li>
              <li><i className="bi bi-geo-alt me-2"></i>{t("address_value")}</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-top border-secondary border-opacity-25">
        <div className="container py-3 d-flex flex-wrap justify-content-between gap-2 small text-white-50">
          <span>© {new Date().getFullYear()} {t("brand")}</span>
          <span>{t("footer_made")}</span>
        </div>
      </div>
    </footer>
  );
}
