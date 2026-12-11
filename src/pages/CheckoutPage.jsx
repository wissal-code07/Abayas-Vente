import { useCallback, useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useLang } from "../i18n/LanguageContext";
import { createAddress, getAddresses } from "../services/authService";
import { createOrder, getCheckoutConfig, getQuote } from "../services/orderService";
import { apiError } from "../lib/format";
import CheckoutProgress from "../components/home/checkout/CheckoutProgress";
import CheckoutAddress from "../components/home/checkout/CheckoutAddress";
import CheckoutDelivery from "../components/home/checkout/CheckoutDelivery";
import CheckoutPayment from "../components/home/checkout/CheckoutPayment";
import CheckoutSummary from "../components/home/checkout/CheckoutSummary";
import "./CheckoutPage.css";

export default function CheckoutPage({ navigate }) {
  const { cart, subtotal, clearCart } = useCart();
  const { t } = useLang();
  const [config, setConfig] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [step, setStep] = useState("address");
  const [completed, setCompleted] = useState([]);
  const [address, setAddress] = useState(null);
  const [delivery, setDelivery] = useState("standard");
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [quote, setQuote] = useState({ subtotal, discount: 0, delivery_price: 0, total: subtotal });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCheckoutConfig(), getAddresses()])
      .then(([cfg, addr]) => { setConfig(cfg); setAddresses(addr); })
      .catch((err) => setLoadError(apiError(err)));
  }, []);

  // Le serveur calcule livraison, remise et total : l'affichage correspond toujours à ce qui sera facturé.
  const refreshQuote = useCallback(async (code = couponCode) => {
    try {
      const q = await getQuote({
        subtotal, coupon_code: code, delivery_method: delivery,
        ...(address?.wilaya_code && { wilaya_code: address.wilaya_code }),
      });
      setQuote(q);
      setCouponError("");
      return true;
    } catch (err) {
      setCouponError(apiError(err));
      return false;
    }
  }, [subtotal, couponCode, delivery, address]);

  useEffect(() => { refreshQuote(); }, [refreshQuote]);

  const applyCoupon = async (code) => {
    const ok = await refreshQuote(code);
    if (ok) setCouponCode(code.toUpperCase());
  };

  const goTo = (next, done) => {
    setCompleted((prev) => [...new Set([...prev, done])]);
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (paymentMethod, notes) => {
    setSubmitting(true);
    setError("");
    try {
      // Nouvelle adresse : on l'enregistre dans le compte si demandé
      if (!address.id && address.save) {
        const wilaya = config.wilayas.find((w) => w.code === address.wilaya_code);
        createAddress({
          first_name: address.first_name, last_name: address.last_name, address: address.address,
          city: address.city, wilaya: wilaya?.name || "", phone: address.phone,
        }).catch(() => {});
      }
      const order = await createOrder({
        items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity, size: i.selectedSize || "", color: i.selectedColor || "" })),
        shipping_name: `${address.first_name} ${address.last_name}`.trim(),
        shipping_address: address.address,
        shipping_city: address.city,
        shipping_phone: address.phone,
        wilaya_code: address.wilaya_code,
        delivery_method: delivery,
        payment_method: paymentMethod,
        coupon_code: couponCode,
        notes,
      });
      clearCart();
      if (order.payment_method === "card" && order.payment_url) {
        window.location.assign(order.payment_url); // page de paiement sécurisée Chargily
      } else {
        navigate(`/commande/confirmation/${order.id}`, null, { replace: true });
      }
    } catch (err) {
      setError(apiError(err, "Erreur lors de la création de la commande."));
      setSubmitting(false);
    }
  };

  if (cart.length === 0 && !submitting) {
    return (
      <div className="checkout-page" style={{ textAlign: "center", paddingTop: 160 }}>
        <p style={{ marginBottom: 24 }}>{t("checkout.emptyCart")}</p>
        <button className="btn btn-primary" onClick={() => navigate("catalogue")}>{t("cart.seeCollection")}</button>
      </div>
    );
  }

  const wilaya = config?.wilayas.find((w) => w.code === address?.wilaya_code);

  return (
    <div className="checkout-page">
      <div className="checkout-page__hero">
        <button className="checkout-page__logo" onClick={() => navigate("home")}>Abayas<span>Vente</span></button>
        <p className="checkout-page__secure">{t("checkout.secure")}</p>
      </div>

      <div className="checkout-page__progress-wrap">
        <CheckoutProgress currentStep={step} completedSteps={completed} onStepClick={setStep} />
      </div>

      <div className="checkout-page__layout">
        <div className="checkout-page__form">
          {loadError && <p role="alert" className="checkout-address__error">{loadError}</p>}
          {!config && !loadError && <p>{t("common.loading")}</p>}
          {config && step === "address" && (
            <CheckoutAddress
              addresses={addresses}
              wilayas={config.wilayas}
              initial={address}
              onNext={(addr) => { setAddress(addr); goTo("delivery", "address"); }}
            />
          )}
          {config && step === "delivery" && (
            <CheckoutDelivery
              methods={config.delivery_methods}
              wilaya={wilaya}
              initial={delivery}
              onBack={() => setStep("address")}
              onNext={(m) => { setDelivery(m); goTo("payment", "delivery"); }}
            />
          )}
          {config && step === "payment" && (
            <CheckoutPayment
              methods={config.payment_methods}
              total={quote.total}
              submitting={submitting}
              error={error}
              onBack={() => setStep("delivery")}
              onSubmit={submit}
            />
          )}
        </div>
        <div className="checkout-page__summary">
          <CheckoutSummary
            cart={cart}
            quote={quote}
            deliveryKnown={!!address?.wilaya_code}
            couponCode={couponCode}
            couponError={couponError}
            onApplyCoupon={applyCoupon}
            onRemoveCoupon={() => { setCouponCode(""); setCouponError(""); }}
          />
        </div>
      </div>
    </div>
  );
}
