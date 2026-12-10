import { useLang } from "../../i18n/LanguageContext";
import "./MarqueeBar.css";

export default function MarqueeBar() {
  const { t } = useLang();
  const base = ["home.marquee1", "home.marquee2", "home.marquee3", "home.marquee4"].map((k) => t(k));
  const items = [...base, ...base]; // doublé pour une boucle continue
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {items.map((item, i) => (
          <span className="marquee__item" key={i}>{item}<span className="marquee__dot" /></span>
        ))}
      </div>
    </div>
  );
}
