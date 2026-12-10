import api from "./api";

// ── Inscription ──
export const register = async (data) => {
  const response = await api.post("/users/register/", {
    email:      data.email.trim().toLowerCase(),
    first_name: data.firstName,
    last_name:  data.lastName,
    phone:      data.phone || "",
    password:   data.password,
    password2:  data.confirmPassword,
  });
  return response.data;
};

// ── Connexion : le serveur renvoie les jetons et le profil ──
export const login = async (email, password) => {
  const { data } = await api.post("/users/login/", { email: email.trim().toLowerCase(), password });
  localStorage.setItem("access_token", data.access);
  localStorage.setItem("refresh_token", data.refresh);
  return data.user;
};

// ── Déconnexion (le jeton est aussi invalidé côté serveur) ──
export const logout = () => {
  const refresh = localStorage.getItem("refresh_token");
  if (refresh) api.post("/users/logout/", { refresh }).catch(() => {});
  ["access_token", "refresh_token", "user"].forEach((k) => localStorage.removeItem(k));
};

export const getCurrentUser = () => {
  try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
};

export const isAuthenticated = () => !!localStorage.getItem("access_token");

// ── Mot de passe oublié ──
export const requestPasswordReset = async (email) =>
  (await api.post("/users/password-reset/", { email })).data;

export const confirmPasswordReset = async (uid, token, newPassword) =>
  (await api.post("/users/password-reset/confirm/", { uid, token, new_password: newPassword })).data;

// ── Profil ──
export const getProfile = async () => (await api.get("/users/profile/")).data;

export const updateProfile = async (data) => (await api.patch("/users/profile/", {
  first_name: data.firstName,
  last_name:  data.lastName,
  phone:      data.phone,
})).data;

export const changePassword = async (oldPassword, newPassword) => (await api.post("/users/change-password/", {
  old_password: oldPassword,
  new_password: newPassword,
})).data;

// ── Adresses (champs au format de l'API : first_name, last_name…) ──
export const getAddresses = async () => {
  const { data } = await api.get("/users/addresses/");
  return Array.isArray(data) ? data : data.results || [];
};
export const createAddress = async (data) => (await api.post("/users/addresses/", data)).data;
export const updateAddress = async (id, data) => (await api.patch(`/users/addresses/${id}/`, data)).data;
export const deleteAddress = async (id) => { await api.delete(`/users/addresses/${id}/`); };
export const setDefaultAddress = async (id) => (await api.post(`/users/addresses/${id}/set-default/`)).data;
