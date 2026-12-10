import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getProduct, getSimilarProducts } from "../services/productService";
import { useLang } from "../i18n/LanguageContext";
import { localized } from "../lib/format";
import { ROUTES } from "../lib/navigation";
import ProductGallery from "../components/product/ProductGallery";
import ProductInfo from "../components/product/ProductInfo";
import ProductReviews from "../components/product/ProductReviews";
import CatalogueCard from "../components/catalogue/CatalogueCard";
import "./ProductPage.css";
import "../components/product/similarProducts.css";

function ProductPageSkeleton() {
  return (
    <div className="product-page">
      <div className="product-page__layout" style={{ paddingTop: 40 }}>
        <div style={{ background: "var(--dark2)", height: "560px", border: "1px solid var(--border)" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", paddingTop: "8px" }}>
          {[80, 200, 40, 120, 60, 160].map((w, i) => (
            <div key={i} className="skeleton-line" style={{ height: "16px", width: `${w}%`, maxWidth: `${w * 3}px` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SimilarProducts({ slug, onAddToCart, navigate }) {
  const { t } = useLang();
  const [similar, setSimilar] = useState([]);

  useEffect(() => {
    getSimilarProducts(slug).then((data) => setSimilar(Array.isArray(data) ? data.slice(0, 4) : [])).catch(() => {});
  }, [slug]);

  if (similar.length === 0) return null;
  return (
    <section className="similar">
      <div className="similar__header">
        <span className="section-tag">{t("product.youMayLike")}</span>
        <h2 className="section-title">{t("product.similar")}</h2>
        <div className="section-line" />
      </div>
      <div className="similar__grid">
        {similar.map((p) => <CatalogueCard key={p.id} product={p} onAddToCart={onAddToCart} navigate={navigate} />)}
      </div>
    </section>
  );
}

export default function ProductPage({ onAddToCart, navigate }) {
  const { slug } = useParams();
  const { t, lang } = useLang();
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    setStatus("loading");
    getProduct(slug)
      .then((p) => { setProduct(p); setStatus("ok"); document.title = `${p.name} — Abayas Vente`; })
      .catch((err) => setStatus(err.response?.status === 404 ? "notfound" : "error"));
    return () => { document.title = "Abayas Vente — Collection Élégante"; };
  }, [slug]);

  if (status === "loading") return <ProductPageSkeleton />;
  if (status !== "ok") {
    return (
      <div className="product-page" style={{ textAlign: "center", padding: "160px 24px" }}>
        <p style={{ marginBottom: 24 }}>{status === "notfound" ? t("product.notFound") : t("common.error")}</p>
        <button className="btn btn-primary" onClick={() => navigate("catalogue")}>{t("cart.seeCollection")}</button>
      </div>
    );
  }

  return (
    <div className="product-page">
      <nav className="product-page__breadcrumb">
        <a href="/" onClick={(e) => { e.preventDefault(); navigate("home"); }}>{t("nav.home")}</a>
        <span className="product-page__breadcrumb-sep">›</span>
        <a href={ROUTES.catalogue} onClick={(e) => { e.preventDefault(); navigate("catalogue"); }}>{t("nav.collection")}</a>
        <span className="product-page__breadcrumb-sep">›</span>
        <span className="product-page__breadcrumb-current">{localized(product, "name", lang)}</span>
      </nav>

      <div className="product-page__layout">
        <div className="product-page__gallery">
          <ProductGallery product={product} />
        </div>
        <div className="product-page__info">
          <ProductInfo product={product} onAddToCart={onAddToCart} navigate={navigate} />
        </div>
      </div>

      <ProductReviews slug={product.slug} navigate={navigate} />
      <SimilarProducts slug={product.slug} onAddToCart={onAddToCart} navigate={navigate} />
    </div>
  );
}
