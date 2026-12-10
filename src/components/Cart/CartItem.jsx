import { useLang } from "../../i18n/LanguageContext";
import { formatPrice, localized } from "../../lib/format";
import "./CartItem.css";

export default function CartItem({ item, index, onRemove, onUpdateQuantity, onOpen }) {
  const { t, lang } = useLang();
  return (
    <div className="cart-item">
      <button className="cart-item__thumb" onClick={onOpen} style={{ background: "var(--dark3)", overflow: "hidden" }}>
        {item.image
          ? <img src={item.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <span style={{ color: "var(--gold)", opacity: 0.3, fontSize: 24 }}>✦</span>}
      </button>
      <div className="cart-item__info">
        <div className="cart-item__top">
          <h4 className="cart-item__name">{localized(item, "name", lang)}</h4>
          <button className="cart-item__remove" onClick={() => onRemove(index)} aria-label={t("cart.remove")}>✕</button>
        </div>
        <div className="cart-item__options">
          {item.selectedSize && <span className="cart-item__tag">{t("product.size")} : {item.selectedSize}</span>}
          {item.selectedColor && <span className="cart-item__tag">{t("product.color")} : {item.selectedColor}</span>}
        </div>
        <div className="cart-item__bottom">
          <span className="cart-item__price">{formatPrice(item.price * item.quantity, lang)}</span>
          <div className="cart-item__qty">
            <button className="cart-item__qty-btn" onClick={() => onUpdateQuantity(index, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
            <span className="cart-item__qty-num">{item.quantity}</span>
            <button className="cart-item__qty-btn" onClick={() => onUpdateQuantity(index, item.quantity + 1)}
              disabled={item.maxStock && item.quantity >= item.maxStock}>+</button>
          </div>
        </div>
      </div>
    </div>
  );
}
