import { useState, useEffect, useRef } from "react";
import { searchProducts } from "../../services/productService";
import { useLang } from "../../i18n/LanguageContext";
import { formatPrice, localized } from "../../lib/format";
import "./SearchBar.css";

const SUGGESTIONS = ["Noir", "Soirée", "Brodée", "Premium", "Dentelle"];

export default function SearchBar({ isOpen, onClose, navigate }) {
  const { t, lang } = useLang();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setResults([]);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  // Recherche dans les vrais produits (attente de 300 ms entre deux frappes)
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setResults([]); return undefined; }
    setLoading(true);
    let annule = false;
    const timer = setTimeout(() => {
      searchProducts(q)
        .then((data) => { if (!annule) setResults(data); })
        .catch(() => { if (!annule) setResults([]); })
        .finally(() => { if (!annule) setLoading(false); });
    }, 300);
    return () => { annule = true; clearTimeout(timer); };
  }, [query]);

  const handleSelect = (product) => { onClose(); navigate("product", product); };
  const handleSearchAll = () => {
    onClose();
    navigate(`/collection${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`);
  };

  return (
    <>
      <div className={`search-overlay ${isOpen ? "search-overlay--visible" : ""}`} onClick={onClose} />
      <div className={`search-bar ${isOpen ? "search-bar--open" : ""}`} role="dialog" aria-label={t("nav.search")}>
        <div className="search-bar__inner">
          <span className="search-bar__icon">🔍</span>
          <input
            ref={inputRef}
            className="search-bar__input"
            type="search"
            placeholder={t("search.placeholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearchAll()}
          />
          {query && <button className="search-bar__clear" onClick={() => setQuery("")} aria-label="✕">✕</button>}
          <button className="search-bar__close" onClick={onClose}>{t("common.close")}</button>
        </div>

        {results.length > 0 && (
          <div className="search-bar__results">
            {results.map((product) => (
              <button key={product.id} className="search-bar__result" onClick={() => handleSelect(product)}>
                {product.primary_image
                  ? <img className="search-bar__result-thumb" src={product.primary_image} alt="" style={{ objectFit: "cover" }} />
                  : <div className="search-bar__result-thumb" style={{ background: "var(--dark3)" }} />}
                <div className="search-bar__result-info">
                  <span className="search-bar__result-name">{localized(product, "name", lang)}</span>
                  <span className="search-bar__result-cat">{localized(product.category, "name", lang)}</span>
                </div>
                <span className="search-bar__result-price">{formatPrice(product.price, lang)}</span>
              </button>
            ))}
            <button className="search-bar__see-all" onClick={handleSearchAll}>{t("search.all")} →</button>
          </div>
        )}

        {query.trim().length >= 2 && !loading && results.length === 0 && (
          <div className="search-bar__no-results">
            <p>{t("search.none", { q: query.trim() })}</p>
            <button className="btn btn--outline" onClick={() => { onClose(); navigate("catalogue"); }}>
              {t("cart.seeCollection")}
            </button>
          </div>
        )}

        {query.trim().length < 2 && (
          <div className="search-bar__suggestions">
            <div className="search-bar__tags">
              {SUGGESTIONS.map((tag) => (
                <button key={tag} className="search-bar__tag" onClick={() => setQuery(tag)}>{tag}</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
