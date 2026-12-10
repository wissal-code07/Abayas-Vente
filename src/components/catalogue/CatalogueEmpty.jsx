import { useLang } from "../../i18n/LanguageContext";
import "./CatalogueEmpty.css";

export default function CatalogueEmpty({ resetFilters }) {
  const { t } = useLang();
  return (
    <div className="cat-empty">
      <div className="cat-empty__icon">✦</div>
      <h3 className="cat-empty__title">{t("cat.empty")}</h3>
      <p className="cat-empty__desc">{t("cat.emptyDesc")}</p>
      <button className="btn btn--primary cat-empty__btn" onClick={resetFilters}>{t("cat.resetFilters")}</button>
    </div>
  );
}
