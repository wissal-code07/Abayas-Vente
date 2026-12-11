import { useLang } from "../../i18n/LanguageContext";

const SORT_OPTIONS = ["newest", "popular", "price_asc", "price_desc"];
import "./CatalogueTopBar.css";

export default function CatalogueTopBar({
  totalCount,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
}) {
  const { t } = useLang();
  return (
    <div className="topbar">
      {/* Results count */}
      <p className="topbar__count">
        {t("cat.found", { n: totalCount })}
      </p>

      <div className="topbar__right">
        {/* Sort */}
        <div className="topbar__sort">
          <label className="topbar__sort-label" htmlFor="tri">{t("cat.sortBy")}</label>
          <select
            id="tri"
            className="topbar__select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            {SORT_OPTIONS.map((opt) => <option key={opt} value={opt}>{t(`sort.${opt}`)}</option>)}
          </select>
        </div>

        {/* View mode */}
        <div className="topbar__view">
          <button
            className={`topbar__view-btn ${viewMode === "grid" ? "topbar__view-btn--active" : ""}`}
            onClick={() => setViewMode("grid")}
            aria-label="Vue grille"
          >
            ⊞
          </button>
          <button
            className={`topbar__view-btn ${viewMode === "list" ? "topbar__view-btn--active" : ""}`}
            onClick={() => setViewMode("list")}
            aria-label="Vue liste"
          >
            ☰
          </button>
        </div>
      </div>
    </div>
  );
}
