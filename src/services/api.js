import axios from "axios";

export const BASE_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

const api = axios.create({ baseURL: BASE_URL, timeout: 30000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const refreshToken = localStorage.getItem("refresh_token");
    const isAuthCall = original?.url?.includes("/users/login");
    if (error.response?.status === 401 && !original._retry && !isAuthCall && refreshToken) {
      original._retry = true;
      try {
        refreshing = refreshing || axios.post(`${BASE_URL}/users/login/refresh/`, { refresh: refreshToken });
        const { data } = await refreshing;
        localStorage.setItem("access_token", data.access);
        if (data.refresh) localStorage.setItem("refresh_token", data.refresh);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        // Session expirée : on se déconnecte sans perdre la page ni le panier
        ["access_token", "refresh_token", "user"].forEach((k) => localStorage.removeItem(k));
        window.dispatchEvent(new Event("session-expired"));
      } finally {
        refreshing = null;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
