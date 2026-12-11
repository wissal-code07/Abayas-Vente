import { usePromoProducts } from "../../hooks/useHomePage";
import { useLang } from "../../i18n/LanguageContext";
import { formatPrice, localized } from "../../lib/format";
import "./PromotionsSection.css";

// N'affiche que de vraies promotions ; la section est masquée s'il n'y en a pas.
export default function PromotionsSection({ navigate }) {
  const { t, lang } = useLang();
  const { products, loading } = usePromoProducts();
  if (loading || products.length === 0) return null;

  return (
    <section className="promos" id="promotions">
      <div className="section-header">
        <span className="section-tag">{t("home.promoTag")}</span>
        <h2 className="section-title" dangerouslySetInnerHTML={{ __html: t("home.promoTitle") }} />
        <div className="section-line" />
      </div>
      <div className="promos__grid">
        {products.map((product) => (
          <div className="promo-card" key={product.id} onClick={() => navigate("product", product)} style={{ cursor: "pointer" }}>
            <div className="promo-card__bg" />
            <span className="promo-card__percent">{product.discount_percent ? `-${product.discount_percent}%` : "Promo"}</span>
            <span className="promo-card__tag">{localized(product.category, "name", lang)}</span>
            <h3 className="promo-card__title">{localized(product, "name", lang)}</h3>
            <div className="promo-card__pricing">
              <span className="promo-card__price">{formatPrice(product.price, lang)}</span>
              {product.old_price && <span className="promo-card__old-price">{formatPrice(product.old_price, lang)}</span>}
            </div>
            <button className="btn btn--primary" onClick={(e) => { e.stopPropagation(); navigate("product", product); }}>
              {t("product.chooseOptions")}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
