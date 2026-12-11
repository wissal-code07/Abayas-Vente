import api from "./api";

export const PAGE_SIZE = 12;

// Liste des produits : { count, next, previous, results }
export const getProducts = async (params = {}) =>
  (await api.get("/products/", { params: { page_size: PAGE_SIZE, ...params } })).data;

export const searchProducts = async (query, limit = 6) =>
  (await api.get("/products/", { params: { search: query, page_size: limit } })).data.results;

export const getProduct = async (slug) => (await api.get(`/products/${slug}/`)).data;
export const getSimilarProducts = async (slug) => (await api.get(`/products/${slug}/similar/`)).data;

export const getCategories = async () => (await api.get("/products/categories/list/")).data;
export const getColors = async () => (await api.get("/products/colors/list/")).data;
export const getSizes = async () => (await api.get("/products/sizes/list/")).data;

// ── Avis ──
export const getReviews = async (slug) => (await api.get(`/products/${slug}/reviews/`)).data;
export const saveReview = async (slug, rating, comment) =>
  (await api.post(`/products/${slug}/reviews/`, { rating, comment })).data;
export const deleteReview = async (slug) => { await api.delete(`/products/${slug}/reviews/`); };

// ── Favoris ──
export const getFavorites = async () => (await api.get("/products/favorites/")).data;
export const addFavorite = async (productId) => (await api.post("/products/favorites/", { product_id: productId })).data;
export const removeFavorite = async (productId) => { await api.delete(`/products/favorites/${productId}/`); };
