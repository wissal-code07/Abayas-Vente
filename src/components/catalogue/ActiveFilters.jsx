import { useLang } from "../../i18n/LanguageContext";
import "./ActiveFilters.css";

export default function ActiveFilters({
  selectedCategory, setSelectedCategory,
  selectedSizes,    toggleSize,
  selectedColors,   toggleColor,
  activeFilterCount, resetFilters,
}) {
  const { t } = useLang();
  if (activeFilterCount === 0) return null;

  return (
    <div className="active-filters">
      <span className="active-filters__label">{t("cat.active")}</span>

      {selectedCategory && (
        <Chip label={selectedCategory} onRemove={() => setSelectedCategory("")} />
      )}

      {selectedSizes.map((s) => (
        <Chip key={s} label={`${t("cat.size")} ${s}`} onRemove={() => toggleSize(s)} />
      ))}

      {selectedColors.map((c) => (
        <Chip key={c} label={c} onRemove={() => toggleColor(c)} />
      ))}

      <button className="active-filters__clear" onClick={resetFilters}>
        {t("cat.clearAll")}
      </button>
    </div>
  );
}

function Chip({ label, onRemove }) {
  return (
    <span className="active-filters__chip">
      {label}
      <button className="active-filters__chip-remove" onClick={onRemove} aria-label={`✕ ${label}`}>
        ×
      </button>
    </span>
  );
}