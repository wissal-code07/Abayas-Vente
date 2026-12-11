import { useEffect, useState } from "react";
import { useCart } from "../../context/CartContext";
import { useLang } from "../../i18n/LanguageContext";
import { getFavorites, removeFavorite } from "../../services/productService";
import CatalogueCard from "../catalogue/CatalogueCard";

export default function AccountFavorites({ navigate }) {
  const { t } = useLang();
  const { addToCart } = useCart();
  const [favorites, setFavorites] = useState(null);

  useEffect(() => { getFavorites().then(setFavorites).catch(() => setFavorites([])); }, []);

  const remove = async (productId) => {
    setFavorites((f) => f.filter((x) => x.product.id !== productId));
    await removeFavorite(productId).catch(() => {});
  };

  if (!favorites) return <p>{t("common.loading")}</p>;
  return (
    <div>
      <h2 className="acc-orders__title" style={{ marginBottom: 24 }}>{t("account.favorites")}</h2>
      {favorites.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>
          <p style={{ marginBottom: 20 }}>{t("account.noFavorites")}</p>
          <button className="btn btn-primary" onClick={() => navigate("catalogue")}>{t("cart.seeCollection")}</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 20 }}>
          {favorites.map(({ id, product }) => (
            <div key={id} style={{ position: "relative" }}>
              <CatalogueCard product={product} onAddToCart={addToCart} navigate={navigate} />
              <button onClick={() => remove(product.id)} title={t("product.removeFavorite")} aria-label={t("product.removeFavorite")}
                style={{ position: "absolute", top: 10, insetInlineEnd: 10, background: "rgba(var(--bg-rgb), .75)", color: "var(--gold)",
                  width: 32, height: 32, borderRadius: "50%", fontSize: 16, zIndex: 2 }}>♥</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
