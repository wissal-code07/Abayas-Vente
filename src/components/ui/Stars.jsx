// Affichage d'une note sur 5 (lecture seule ou sélection)
export default function Stars({ value = 0, count, small = false, onChange }) {
  const size = small ? 12 : 18;
  return (
    <span className="stars" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: size }}
      aria-label={`${value || 0} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const plein = n <= Math.round(value || 0);
        const etoile = <span style={{ color: plein ? "var(--gold)" : "var(--dark4)" }}>★</span>;
        return onChange
          ? <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n}/5`}
              style={{ fontSize: size + 8, lineHeight: 1, padding: "0 2px" }}>{etoile}</button>
          : <span key={n}>{etoile}</span>;
      })}
      {count !== undefined && <span style={{ fontSize: 11, color: "var(--text-muted)", marginInlineStart: 6 }}>({count})</span>}
    </span>
  );
}
