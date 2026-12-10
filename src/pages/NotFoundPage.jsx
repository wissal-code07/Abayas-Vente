import { useLang } from "../i18n/LanguageContext";

export default function NotFoundPage({ navigate }) {
  const { t } = useLang();
  return (
    <div style={{ minHeight: "60vh", display: "grid", placeItems: "center", textAlign: "center", padding: "140px 24px 60px" }}>
      <div>
        <p className="section-tag">404</p>
        <h1 className="section-title" style={{ marginBottom: 32 }}>{t("common.notFound")}</h1>
        <button className="btn btn-primary" onClick={() => navigate("home")}>{t("common.backHome")}</button>
      </div>
    </div>
  );
}
