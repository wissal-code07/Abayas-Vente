import { useLang } from "../../i18n/LanguageContext";
import "./HeroSection.css";
import heroImage from "../../assets/Abaya.webp";

export default function HeroSection({ navigate }) {
  const { t } = useLang();
  const stats = [["58", "home.stat1"], ["48h", "home.stat2"], ["✦", "home.stat3"]];
  return (
    <section className="hero">
      <div className="hero__bg" />
      <div className="hero__pattern" />
      <div className="hero__ornament"><img src={heroImage} alt="" className="hero__ornament-img" /></div>
      <div className="hero__content">
        <div className="hero__tag">{t("home.tag")}</div>
        <h1 className="hero__title" dangerouslySetInnerHTML={{ __html: t("home.title") }} />
        <p className="hero__subtitle">{t("home.subtitle")}</p>
        <div className="hero__cta">
          <button className="btn btn--primary" onClick={() => navigate("catalogue")}>{t("home.discover")}</button>
          <button className="btn btn--outline" onClick={() => navigate("promotions")}>{t("home.seePromos")}</button>
        </div>
      </div>
      <div className="hero__stats">
        {stats.map(([num, key]) => (
          <div className="hero__stat" key={key}>
            <div className="hero__stat-num">{num}</div>
            <div className="hero__stat-label">{t(key)}</div>
          </div>
        ))}
      </div>
      <div className="hero__scroll">
        <span className="hero__scroll-line" />
        {t("home.scroll")}
      </div>
    </section>
  );
}
