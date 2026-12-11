import { useState, useEffect } from "react";
import { getProducts, getCategories, getColors, getSizes, PAGE_SIZE } from "../services/productService";

// ── Hook pour la liste des produits avec filtres ──
export function useProducts(filters = {}) {
  const key = JSON.stringify(filters);
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProducts(JSON.parse(key));
        setProducts(data.results);
        setTotalCount(data.count);
        setTotalPages(Math.max(1, Math.ceil(data.count / PAGE_SIZE)));
      } catch {
        setError("Erreur lors du chargement des produits.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [key]);

  return { products, loading, error, totalCount, totalPages };
}

// ── Hook pour les filtres (catégories, couleurs, tailles) ──
export function useProductFilters() {
  const [categories, setCategories] = useState([]);
  const [colors, setColors]         = useState([]);
  const [sizes, setSizes]           = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [cats, cols, sizs] = await Promise.all([
          getCategories(),
          getColors(),
          getSizes(),
        ]);
        setCategories(cats);
        setColors(cols);
        setSizes(sizs);
      } catch {
        // filtres indisponibles : la page reste utilisable sans eux
      } finally {
        setLoading(false);
      }
    };
    fetchFilters();
  }, []);

  return { categories, colors, sizes, loading };
}
