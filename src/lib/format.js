// Fonctions utilitaires partagées

export const formatPrice = (p, lang = "fr") => {
  const n = Number(p || 0);
  const txt = new Intl.NumberFormat(lang === "ar" ? "ar-DZ" : "fr-DZ", { maximumFractionDigits: 0 }).format(n);
  return lang === "ar" ? `${txt} د.ج` : `${txt} DA`;
};

export const formatDate = (d, lang = "fr", withTime = false) => {
  if (!d) return "";
  const opts = { day: "2-digit", month: "short", year: "numeric" };
  if (withTime) Object.assign(opts, { hour: "2-digit", minute: "2-digit" });
  return new Date(d).toLocaleDateString(lang === "ar" ? "ar-DZ" : "fr-FR", opts);
};

/** Transforme une erreur d'API en message lisible. */
export function apiError(err, fallback = "Une erreur est survenue.") {
  if (!err?.response) return "Impossible de joindre le serveur. Vérifiez votre connexion.";
  const data = err.response.data;
  if (!data || typeof data === "string") return fallback;
  if (data.detail) return data.detail;
  if (data.error) return data.error;
  const first = Object.values(data)[0];
  if (Array.isArray(first)) return typeof first[0] === "string" ? first[0] : JSON.stringify(first[0]);
  if (typeof first === "string") return first;
  return fallback;
}

/** Les listes paginées de l'API renvoient { results }, les autres un tableau. */
export const asList = (data) => (Array.isArray(data) ? data : data?.results || []);

/** Nom du produit dans la langue courante (repli sur le français). */
export const localized = (obj, field, lang) => (lang === "ar" && obj?.[`${field}_ar`]) || obj?.[field] || "";
