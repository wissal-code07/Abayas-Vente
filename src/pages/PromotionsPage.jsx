// src/pages/PromotionsPage.jsx
import { useState, useEffect } from "react";
import { getProducts } from "../services/productService";
import { useLang } from "../i18n/LanguageContext";
import { formatPrice } from "../lib/format";
import CatalogueCard from "../components/catalogue/CatalogueCard";
import "./PromotionsPage.css";

export default function PromotionsPage({ onAddToCart, navigate }) {
  const { t, lang } = useLang();
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    setLoading(true);
    getProducts({ promo: true, ordering: "-created_at", page_size: 100 })
      .then(data => setProducts(data.results || []))
      .catch(() => setError("Erreur lors du chargement des promotions."))
      .finally(() => setLoading(false));
  }, []);

  const totalSavings   = products.reduce((sum, p) => sum + (p.old_price ? p.old_price - p.price : 0), 0);
  const maxDiscount    = products.length > 0 ? Math.max(...products.map(p => p.discount_percent || 0)) : 0;

  return (
    <div className="promos-page">
      <div className="promos-page__hero">
        <span className="promos-page__tag">{t("promo.tag")}</span>
        <h1 className="promos-page__title" dangerouslySetInnerHTML={{ __html: t("promo.title") }} />
        <p className="promos-page__desc">
          Des réductions exceptionnelles sur une sélection de pièces premium.
          Profitez-en avant la fin des stocks.
        </p>
        <div className="promos-page__line" />
      </div>

      {!loading && products.length > 0 && (
        <div className="promos-page__stats">
          <div className="promos-page__stat">
            <span className="promos-page__stat-num">{products.length}</span>
            <span className="promos-page__stat-label">{t("promo.count")}</span>
          </div>
          <div className="promos-page__stat-divider" />
          <div className="promos-page__stat">
            <span className="promos-page__stat-num">{t("promo.upTo", { n: maxDiscount })}</span>
            <span className="promos-page__stat-label">{t("promo.discount")}</span>
          </div>
          <div className="promos-page__stat-divider" />
          <div className="promos-page__stat">
            <span className="promos-page__stat-num">{formatPrice(totalSavings, lang)}</span>
            <span className="promos-page__stat-label">{t("promo.savings")}</span>
          </div>
        </div>
      )}

      <div className="promos-page__countdown">
        <span className="promos-page__countdown-icon">⏳</span>
        <span>{t("promo.banner")}</span>
      </div>

      <div className="promos-page__content">
        {loading && (
          <div className="promos-page__loading">
            <div className="catalogue-page__spinner" />
            <p>{t("common.loading")}</p>
          </div>
        )}

        {error && !loading && (
          <div className="promos-page__empty">
            <p>{error}</p>
            <button className="btn btn--outline" onClick={() => navigate("catalogue")}>
              Voir toute la collection
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="promos-page__count">
              <span>{products.length}</span> offre{products.length > 1 ? "s" : ""} disponible{products.length > 1 ? "s" : ""}
            </p>

            {products.length === 0 ? (
              <div className="promos-page__empty">
                <p>{t("promo.none")}</p>
                <button className="btn btn--outline" onClick={() => navigate("catalogue")}>
                  Voir toute la collection
                </button>
              </div>
            ) : (
              <div className="promos-page__grid">
                {products.map((product) => (
                  <CatalogueCard
                    key={product.id}
                    product={product}
                    viewMode="grid"
                    onAddToCart={onAddToCart}
                    navigate={navigate}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
