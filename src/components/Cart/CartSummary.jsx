import { useCart } from "../../context/CartContext";
import { useLang } from "../../i18n/LanguageContext";
import { formatPrice } from "../../lib/format";
import "./CartSummary.css";

// Les frais de livraison (selon la wilaya) et les codes promo sont calculés
// par le serveur à l'étape de commande : aucun montant n'est inventé ici.
export default function CartSummary({ onCheckout }) {
  const { subtotal } = useCart();
  const { t, lang } = useLang();
  return (
    <div className="cart-summary">
      <div className="cart-summary__totals">
        <div className="cart-summary__row cart-summary__row--total">
          <span>{t("cart.subtotal")}</span>
          <span>{formatPrice(subtotal, lang)}</span>
        </div>
        <p className="cart-summary__delivery-hint">{t("cart.deliveryNote")}</p>
      </div>
      <button className="cart-summary__checkout-btn" onClick={onCheckout}>{t("cart.checkout")}</button>
      <p className="cart-summary__secure">{t("checkout.secure")}</p>
    </div>
  );
}
