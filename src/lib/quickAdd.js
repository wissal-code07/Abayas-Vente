// Ajout rapide depuis une carte produit : si le produit a des tailles ou des couleurs,
// on ouvre sa fiche pour les choisir (sinon la commande serait refusée faute de variante).
export const needsOptions = (p) => (p.sizes?.length || 0) > 0 || (p.colors?.length || 0) > 0;
export const isOutOfStock = (p) => p.in_stock === false || p.stock === 0;

export function quickAdd(product, { onAddToCart, navigate }) {
  if (isOutOfStock(product)) return;
  if (needsOptions(product)) navigate("product", product);
  else onAddToCart({ ...product, quantity: 1 });
}
