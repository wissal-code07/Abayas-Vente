// Fait le lien entre les noms de pages utilisés dans les composants (« catalogue », « product »…)
// et les vraies adresses du site.
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

export const ROUTES = {
  home: "/",
  catalogue: "/collection",
  collection: "/collection",
  nouveautes: "/nouveautes",
  promotions: "/promotions",
  about: "/a-propos",
  login: "/connexion",
  register: "/inscription",
  "forgot-password": "/mot-de-passe-oublie",
  account: "/compte",
  orders: "/compte/commandes",
  favorites: "/compte/favoris",
  checkout: "/commande",
  admin: "/admin",
  settings: "/parametres",
};

export function pathFor(destination, data) {
  if (typeof destination === "string" && destination.startsWith("/")) return destination;
  if (destination === "product") return data?.slug ? `/produit/${data.slug}` : ROUTES.catalogue;
  return ROUTES[destination] || "/";
}

export function useAppNavigate() {
  const navigate = useNavigate();
  return useCallback((destination, data = null, options = {}) => {
    navigate(pathFor(destination, data), options);
  }, [navigate]);
}
