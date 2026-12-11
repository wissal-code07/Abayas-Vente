import api, { BASE_URL } from "./api";

const list = (data) => (Array.isArray(data) ? data : data.results || []);

// ── Tableau de bord & statistiques (period = nombre de jours) ──
export const getAdminStats = async (period = 30) => (await api.get("/admin/stats/", { params: { period } })).data;
export const getRevenueData = async (period = 7) => (await api.get("/admin/revenue/", { params: { period } })).data;

// ── Commandes ──
export const getAdminOrders = async (params = {}) => (await api.get("/admin/orders/", { params })).data;
export const getAdminOrder = async (id) => (await api.get(`/admin/orders/${id}/`)).data;
export const updateOrder = async (orderId, data) => (await api.patch(`/admin/orders/${orderId}/`, data)).data;
export const updateOrderStatus = (orderId, status) => updateOrder(orderId, { status });

/** Télécharge l'export CSV des commandes (avec les filtres en cours). */
export const exportOrdersCsv = async (params = {}) => {
  const response = await api.get("/admin/orders/export/", { params, responseType: "blob" });
  const url = URL.createObjectURL(response.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `commandes_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// ── Produits ──
export const getAdminProducts = async (params = {}) => (await api.get("/admin/products/", { params })).data;
export const createProduct = async (data) => (await api.post("/admin/products/", data)).data;
export const updateProduct = async (id, data) => (await api.patch(`/admin/products/${id}/`, data)).data;
export const deleteProduct = async (id) => { await api.delete(`/admin/products/${id}/`); };
export const toggleProductStatus = (id, isActive) => updateProduct(id, { is_active: isActive });

// ── Images (envoi de plusieurs fichiers en une fois) ──
export const getProductImages = async (productId) => (await api.get(`/admin/products/${productId}/images/`)).data;
export const uploadProductImages = async (productId, files, firstIsPrimary = false) => {
  const formData = new FormData();
  files.forEach((f) => formData.append("images", f));
  formData.append("is_primary", String(firstIsPrimary));
  const { data } = await api.post(`/admin/products/${productId}/images/`, formData);
  return Array.isArray(data) ? data : [data];
};
export const uploadProductImage = (productId, file, isPrimary = false) => uploadProductImages(productId, [file], isPrimary);
export const setPrimaryImage = async (imageId) => (await api.post(`/admin/images/${imageId}/primary/`)).data;
export const deleteProductImage = async (imageId) => (await api.delete(`/admin/images/${imageId}/delete/`)).data;

// ── Clients ──
export const getAdminClients = async (params = {}) => (await api.get("/admin/users/", { params })).data;
export const toggleClientStatus = async (userId, isActive) =>
  (await api.patch(`/admin/users/${userId}/toggle/`, { is_active: isActive })).data;

// ── Référentiels ──
export const getCategories = async () => list((await api.get("/admin/categories/")).data);
export const getColors = async () => list((await api.get("/admin/colors/")).data);
export const getSizes = async () => list((await api.get("/admin/sizes/")).data);
export const createCategory = async (data) => (await api.post("/admin/categories/", data)).data;
export const createColor = async (data) => (await api.post("/admin/colors/", data)).data;
export const createSize = async (data) => (await api.post("/admin/sizes/", data)).data;

// ── Codes promo ──
export const getCoupons = async () => list((await api.get("/admin/coupons/")).data);
export const createCoupon = async (data) => (await api.post("/admin/coupons/", data)).data;
export const updateCoupon = async (id, data) => (await api.patch(`/admin/coupons/${id}/`, data)).data;
export const deleteCoupon = async (id) => { await api.delete(`/admin/coupons/${id}/`); };

// ── Tarifs de livraison ──
export const getWilayas = async () => list((await api.get("/admin/wilayas/")).data);
export const updateWilaya = async (code, data) => (await api.patch(`/admin/wilayas/${code}/`, data)).data;

// ── Avis ──
export const getAdminReviews = async (params = {}) => (await api.get("/admin/reviews/", { params })).data;
export const updateReview = async (id, data) => (await api.patch(`/admin/reviews/${id}/`, data)).data;
export const deleteAdminReview = async (id) => { await api.delete(`/admin/reviews/${id}/`); };

export { BASE_URL };
