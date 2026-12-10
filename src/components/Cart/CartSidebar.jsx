import { useEffect } from "react";
import { useCart } from "../../context/CartContext";
import { useLang } from "../../i18n/LanguageContext";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";
import "./CartSidebar.css";

export default function CartSidebar({ navigate }) {
  const { cart, isOpen, closeCart, removeFromCart, updateQuantity, count } = useCart();
  const { t } = useLang();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeCart]);

  const go = (page, data) => { closeCart(); navigate(page, data); };

  return (
    <>
      <div className={`cart-overlay ${isOpen ? "cart-overlay--visible" : ""}`} onClick={closeCart} />
      <aside className={`cart-sidebar ${isOpen ? "cart-sidebar--open" : ""}`} aria-hidden={!isOpen}>
        <div className="cart-sidebar__header">
          <div className="cart-sidebar__title-wrap">
            <h2 className="cart-sidebar__title">{t("cart.title")}</h2>
            {count > 0 && <span className="cart-sidebar__count">{t("cart.items", { n: count })}</span>}
          </div>
          <button className="cart-sidebar__close" onClick={closeCart} aria-label={t("common.close")}>✕</button>
        </div>

        {cart.length === 0 ? (
          <div className="cart-sidebar__empty">
            <div className="cart-sidebar__empty-icon">🛍</div>
            <p className="cart-sidebar__empty-title">{t("cart.empty")}</p>
            <p className="cart-sidebar__empty-desc">{t("cart.emptyDesc")}</p>
            <button className="btn btn-primary cart-sidebar__empty-btn" onClick={() => go("catalogue")}>
              {t("cart.seeCollection")}
            </button>
          </div>
        ) : (
          <>
            <div className="cart-sidebar__items">
              {cart.map((item, index) => (
                <CartItem
                  key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                  item={item}
                  index={index}
                  onRemove={removeFromCart}
                  onUpdateQuantity={updateQuantity}
                  onOpen={() => go("product", item)}
                />
              ))}
            </div>
            <button className="cart-sidebar__continue" onClick={() => go("catalogue")}>{t("cart.continue")}</button>
            <CartSummary onCheckout={() => go("checkout")} />
          </>
        )}
      </aside>
    </>
  );
}
