import { useLang } from "../../i18n/LanguageContext";
import { formatPrice, localized } from "../../lib/format";
import { isOutOfStock, needsOptions, quickAdd } from "../../lib/quickAdd";
import { pathFor } from "../../lib/navigation";
import Stars from "../ui/Stars";
import "./CatalogueCard.css";

export default function CatalogueCard({ product, viewMode = "grid", onAddToCart, navigate }) {
  const { t, lang } = useLang();
  const { category, price, old_price, badge, primary_image, sizes, discount_percent, rating } = product;
  const rupture = isOutOfStock(product);

  const open = (e) => { e?.preventDefault(); navigate("product", product); };
  const add = (e) => { e.stopPropagation(); e.preventDefault(); quickAdd(product, { onAddToCart, navigate }); };
  const label = rupture ? t("product.outOfStock") : needsOptions(product) ? t("product.chooseOptions") : t("product.addToCart");

  return (
    <article className={`cat-card cat-card--${viewMode}`} onClick={open} style={{ cursor: "pointer" }}>
      <div className="cat-card__img" style={!primary_image ? { background: "var(--dark3)" } : {}}>
        {primary_image
          ? <img src={primary_image} alt={localized(product, "name", lang)} className="cat-card__img-photo" loading="lazy" />
          : <div className="cat-card__img-placeholder" />}
        {badge && !rupture && (
          <span className={`cat-card__badge cat-card__badge--${badge}`}>
            {badge === "new" ? t("product.new") : discount_percent ? `-${discount_percent}%` : "Promo"}
          </span>
        )}
        {rupture && <span className="cat-card__badge cat-card__badge--promo">{t("product.outOfStock")}</span>}
        <div className="cat-card__overlay">
          <button className="cat-card__quick-btn" onClick={add} disabled={rupture}>{label}</button>
        </div>
      </div>

      <div className="cat-card__info">
        <p className="cat-card__category">{localized(category, "name", lang)}</p>
        <h3 className="cat-card__name">
          <a href={pathFor("product", product)} onClick={open}>{localized(product, "name", lang)}</a>
        </h3>
        {rating?.count > 0 && <Stars value={rating.average} count={rating.count} small />}

        {viewMode === "list" && sizes?.length > 0 && (
          <div className="cat-card__sizes">
            {sizes.map((s) => <span className="cat-card__size-tag" key={s.id}>{s.name}</span>)}
          </div>
        )}

        <div className="cat-card__footer">
          <div className="cat-card__pricing">
            <span className="cat-card__price">{formatPrice(price, lang)}</span>
            {old_price && <span className="cat-card__price-old">{formatPrice(old_price, lang)}</span>}
          </div>
          <button className="cat-card__add-btn" onClick={add} disabled={rupture} aria-label={label} title={label}>+</button>
        </div>
      </div>
    </article>
  );
}
