import api from "./api";

// Wilayas, modes de livraison et de paiement disponibles
export const getCheckoutConfig = async () => (await api.get("/orders/config/")).data;

// Calcul du total (livraison selon la wilaya, code promo) sans créer de commande
export const getQuote = async (payload) => (await api.post("/orders/quote/", payload)).data;

// items: [{ product_id, quantity, size, color }], wilaya_code, delivery_method, payment_method, coupon_code…
export const createOrder = async (orderData) => (await api.post("/orders/", orderData)).data;

export const getOrders = async () => {
  const { data } = await api.get("/orders/", { params: { page_size: 100 } });
  return Array.isArray(data) ? data : data.results || [];
};
export const getOrder = async (id) => (await api.get(`/orders/${id}/`)).data;
export const cancelOrder = async (id) => (await api.post(`/orders/${id}/cancel/`)).data;
export const payOrder = async (id) => (await api.post(`/orders/${id}/pay/`)).data;
