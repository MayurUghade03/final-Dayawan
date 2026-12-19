import { Link } from "react-router-dom";
import { useLang } from "@/i18n/LanguageContext";
import { useServiceCatalog } from "@/contexts/ServiceCatalogContext";

const CATEGORY_META = {
  gov: { icon: "bi-building", title: "cat_gov" },
  farm: { icon: "bi-tree", title: "cat_farm" },
  online: { icon: "bi-globe2", title: "cat_online" },
};

export function ServiceCard({ service }) {
  return (
    <Link to={`/services/${service.id}`} className="text-decoration-none text-dark h-100">
      <article className="service-card p-4 h-100">
        {service.image_url ? (
          <img
            src={service.image_url}
            alt={service.title}
            className="rounded-4 w-100 mb-4"
            style={{ height: "170px", objectFit: "cover" }}
            loading="lazy"
          />
        ) : (
          <span className="icon-box mb-4">
            <i className="bi bi-file-earmark-text"></i>
          </span>
        )}
        <h3 className="h5 fw-bold mb-2">{service.title}</h3>
        <p className="text-secondary small mb-4">{service.description}</p>
        <span className="text-primary fw-semibold small">
          View details <i className="bi bi-arrow-right ms-1"></i>
        </span>
      </article>
    </Link>
  );
}

export function Services({ limit, showHeader = true }) {
  const { t } = useLang();
  const { services } = useServiceCatalog();

  return (
    <section className="py-5 bg-white" id="services">
      <div className="container py-lg-4">
        {showHeader && (
          <div className="text-center mx-auto mb-5" style={{ maxWidth: "680px" }}>
            <div className="section-kicker mb-2">{t("nav_services")}</div>
            <h2 className="section-title fw-bold mb-3">{t("services_title")}</h2>
            <p className="text-secondary">{t("services_sub")}</p>
          </div>
        )}

        <div className="d-grid gap-5">
          {["gov", "farm", "online"].map((category) => {
            const meta = CATEGORY_META[category];
            const items = services
              .filter((service) => service.category === category && service.active)
              .slice(0, limit || undefined);

            if (!items.length) return null;

            return (
              <div key={category}>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div className="d-flex align-items-center gap-3">
                    <span className="icon-box">
                      <i className={`bi ${meta.icon}`}></i>
                    </span>
                    <h3 className="h4 fw-bold mb-0">{t(meta.title)}</h3>
                  </div>
                  {limit && (
                    <Link to="/services" className="small fw-semibold">
                      {t("view_all")} <i className="bi bi-arrow-right"></i>
                    </Link>
                  )}
                </div>
                <div className="row g-4">
                  {items.map((service) => (
                    <div className="col-md-6 col-lg-4" key={service.id}>
                      <ServiceCard service={service} />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
