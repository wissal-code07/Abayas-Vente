import { useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../i18n/LanguageContext";
import { addFavorite, removeFavorite } from "../../services/productService";
import { formatPrice, localized } from "../../lib/format";
import Stars from "../ui/Stars";
import "./ProductInfo.css";

export default function ProductInfo({ product, onAddToCart, navigate }) {
  const { t, lang } = useLang();
  const { isAuthenticated } = useAuth();
  const [selectedSize,  setSelectedSize]  = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity,      setQuantity]      = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [message,       setMessage]       = useState("");
  const [favorite,      setFavorite]      = useState(!!product.is_favorite);

  const sizes    = product.sizes  || [];
  const colors   = product.colors || [];
  const variants = product.variants || [];
  const hasVariants = variants.length > 0;

  // Stock disponible pour une combinaison (avec variantes) ou pour le produit
  const stockFor = (size, color) => {
    if (!hasVariants) return product.stock;
    return variants
      .filter((v) => (!size || v.size === size) && (!color || v.color === color))
      .reduce((s, v) => s + v.stock, 0);
  };
  const available = useMemo(
    () => stockFor(selectedSize, selectedColor),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedSize, selectedColor, product]
  );
  const complete = (!sizes.length || selectedSize) && (!colors.length || selectedColor);
  const outOfStock = product.stock === 0 || (complete && available === 0);

  const handleAddToCart = () => {
    if (sizes.length > 0 && !selectedSize) { setMessage(t("product.chooseSize")); return; }
    if (colors.length > 0 && !selectedColor) { setMessage(t("product.chooseColor")); return; }
    onAddToCart({
      ...product,
      primary_image: product.images?.[0]?.image,
      selectedSize: selectedSize || "",
      selectedColor: selectedColor || "",
      maxStock: available,
      quantity: Math.min(quantity, available),
    });
    setMessage("");
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  const toggleFavorite = async () => {
    if (!isAuthenticated) { navigate("login"); return; }
    const next = !favorite;
    setFavorite(next);
    try {
      if (next) await addFavorite(product.id);
      else await removeFavorite(product.id);
    } catch {
      setFavorite(!next);
    }
  };

  const choose = (setter, value) => { setter(value); setQuantity(1); setMessage(""); };

  return (
    <div className="product-info">
      <p className="product-info__category">{localized(product.category, "name", lang)}</p>
      <h1 className="product-info__name">{localized(product, "name", lang)}</h1>
      {product.rating?.count > 0 && (
        <a href="#avis" style={{ display: "inline-block", marginBottom: 12 }}>
          <Stars value={product.rating.average} count={product.rating.count} />
        </a>
      )}

      <div className="product-info__pricing">
        <span className="product-info__price">{formatPrice(product.price, lang)}</span>
        {product.old_price && (
          <>
            <span className="product-info__price-old">{formatPrice(product.old_price, lang)}</span>
            {product.discount_percent && <span className="product-info__discount">-{product.discount_percent}%</span>}
          </>
        )}
      </div>

      <div className="product-info__divider" />
      {localized(product, "description", lang) && (
        <p className="product-info__desc">{localized(product, "description", lang)}</p>
      )}
      <div className="product-info__divider" />

      {colors.length > 0 && (
        <div className="product-info__section">
          <p className="product-info__section-title">
            {t("product.color")}
            {selectedColor && <span className="product-info__selected-value"> — {selectedColor}</span>}
          </p>
          <div className="product-info__colors">
            {colors.map((color) => {
              const epuise = hasVariants && stockFor(selectedSize, color.name) === 0;
              return (
                <button
                  key={color.id}
                  className={`product-info__color-btn ${selectedColor === color.name ? "product-info__color-btn--active" : ""}`}
                  style={{ background: color.hex || "#555", opacity: epuise ? 0.3 : 1 }}
                  onClick={() => choose(setSelectedColor, color.name)}
                  title={`${localized(color, "name", lang)}${epuise ? ` — ${t("product.unavailable")}` : ""}`}
                  aria-label={localized(color, "name", lang)}
                  aria-pressed={selectedColor === color.name}
                />
              );
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div className="product-info__section">
          <p className="product-info__section-title">
            {t("product.size")}
            {selectedSize && <span className="product-info__selected-value"> — {selectedSize}</span>}
          </p>
          <div className="product-info__sizes">
            {sizes.map((size) => {
              const epuise = hasVariants && stockFor(size.name, selectedColor) === 0;
              return (
                <button
                  key={size.id}
                  className={`product-info__size-btn ${selectedSize === size.name ? "product-info__size-btn--active" : ""}`}
                  onClick={() => choose(setSelectedSize, size.name)}
                  disabled={epuise}
                  style={epuise ? { opacity: 0.35, textDecoration: "line-through" } : undefined}
                  aria-pressed={selectedSize === size.name}
                >
                  {size.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="product-info__section">
        <p className="product-info__section-title">{t("product.quantity")}</p>
        <div className="product-info__qty">
          <button className="product-info__qty-btn" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
          <span className="product-info__qty-num">{quantity}</span>
          <button className="product-info__qty-btn" onClick={() => setQuantity((q) => Math.min(available || 1, q + 1))}>+</button>
        </div>
        {complete && available > 0 && available < 5 && (
          <p style={{ fontSize: "11px", color: "var(--warning-text)", marginTop: "8px" }}>⚠ {t("product.onlyLeft", { n: available })}</p>
        )}
        {outOfStock && <p style={{ fontSize: "11px", color: "#cc4444", marginTop: "8px" }}>{t("product.outOfStock")}</p>}
      </div>

      {message && <p role="alert" style={{ color: "var(--warning-text)", fontSize: 13, marginBottom: 12 }}>{message}</p>}

      <div className="product-info__divider" />
      <div className="product-info__actions">
        <button
          className={`product-info__add-btn ${addedFeedback ? "product-info__add-btn--added" : ""}`}
          onClick={handleAddToCart}
          disabled={outOfStock}
        >
          {addedFeedback ? t("product.added") : outOfStock ? t("product.outOfStock") : t("product.addToCart")}
        </button>
        <button
          className="product-info__wishlist-btn"
          onClick={toggleFavorite}
          aria-pressed={favorite}
          aria-label={favorite ? t("product.removeFavorite") : t("product.addFavorite")}
          title={favorite ? t("product.removeFavorite") : t("product.addFavorite")}
          style={favorite ? { color: "var(--gold)", borderColor: "var(--gold)" } : undefined}
        >
          {favorite ? "♥" : "♡"}
        </button>
      </div>

      <div className="product-info__shipping">
        <div className="product-info__shipping-item"><span className="product-info__shipping-icon">🚚</span><span>{t("product.shipping1")}</span></div>
        <div className="product-info__shipping-item"><span className="product-info__shipping-icon">💵</span><span>{t("product.shipping2")}</span></div>
        <div className="product-info__shipping-item"><span className="product-info__shipping-icon">✦</span><span>{t("product.shipping3")}</span></div>
      </div>
    </div>
  );
}
