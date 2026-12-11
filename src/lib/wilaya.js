// Retrouve le code d'une wilaya à partir du texte enregistré dans une adresse
// (« Alger », « Alger (16) », « 16 - Alger »…).
const normaliser = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/-/g, " ").trim();

export function findWilayaCode(wilayas, texte) {
  if (!texte) return "";
  const code = String(texte).match(/\b(\d{1,2})\b/);
  if (code && wilayas.some((w) => w.code === Number(code[1]))) return Number(code[1]);
  const nom = normaliser(String(texte).replace(/\(.*\)/, ""));
  return wilayas.find((w) => normaliser(w.name) === nom)?.code || "";
}

export const wilayaLabel = (w, lang = "fr") => `${String(w.code).padStart(2, "0")} - ${lang === "ar" && w.name_ar ? w.name_ar : w.name}`;
