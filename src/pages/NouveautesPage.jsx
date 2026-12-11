// src/pages/NouveautesPage.jsx
import { useState, useEffect } from "react";
import { getProducts } from "../services/productService";
import { useLang } from "../i18n/LanguageContext";
import CatalogueCard from "../components/catalogue/CatalogueCard";
import "./NouveautesPage.css";

export default function NouveautesPage({ onAddToCart, navigate }) {
  const { t } = useLang();
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    setLoading(true);
    getProducts({ badge: "new", ordering: "-created_at", page_size: 100 })
      .then(data => setProducts(data.results || []))
      .catch(() => setError("Erreur lors du chargement des nouveautés."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="nouveautes-page">
      <div className="nouveautes-page__hero">
        <span className="nouveautes-page__tag">{t("new.tag")}</span>
        <h1 className="nouveautes-page__title" dangerouslySetInnerHTML={{ __html: t("new.title") }} />
        <p className="nouveautes-page__desc">
          Découvrez en avant-première nos dernières créations.
          Des pièces exclusives renouvelées chaque semaine.
        </p>
        <div className="nouveautes-page__line" />
      </div>

      <div className="nouveautes-page__banner">
        <span>{t("new.b1")}</span>
        <span>{t("new.b2")}</span>
        <span>{t("new.b3")}</span>
      </div>

      <div className="nouveautes-page__content">
        {loading && (
          <div className="nouveautes-page__loading">
            <div className="catalogue-page__spinner" />
            <p>{t("common.loading")}</p>
          </div>
        )}

        {error && !loading && (
          <div className="nouveautes-page__empty">
            <p>{error}</p>
            <button className="btn btn--outline" onClick={() => navigate("catalogue")}>
              Voir toute la collection
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="nouveautes-page__count">
              <span>{products.length}</span> nouveau{products.length > 1 ? "x" : ""} modèle{products.length > 1 ? "s" : ""}
            </p>

            {products.length === 0 ? (
              <div className="nouveautes-page__empty">
                <p>{t("new.none")}</p>
                <button className="btn btn--outline" onClick={() => navigate("catalogue")}>
                  Voir toute la collection
                </button>
              </div>
            ) : (
              <div className="nouveautes-page__grid">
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
