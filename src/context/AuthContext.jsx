// Session de l'utilisateur. Le rôle (is_staff) est toujours vérifié auprès du serveur
// au démarrage : modifier le localStorage ne donne pas accès à l'administration.
import { createContext, useContext, useEffect, useState } from "react";
import { getProfile, getCurrentUser, logout as logoutService, isAuthenticated as hasToken } from "../services/authService";

const AuthContext = createContext(null);

// Format utilisé dans toute l'interface
export const toUser = (u) => u && ({
  id: u.id, email: u.email, phone: u.phone || "",
  firstName: u.first_name ?? u.firstName ?? "", lastName: u.last_name ?? u.lastName ?? "",
  is_staff: !!u.is_staff, created_at: u.created_at,
});

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => (hasToken() ? getCurrentUser() : null));
  const [checking, setChecking] = useState(hasToken());

  const setUser = (data) => {
    const u = data ? toUser(data) : null;
    setUserState(u);
    if (u) localStorage.setItem("user", JSON.stringify(u));
    else localStorage.removeItem("user");
  };

  useEffect(() => {
    if (!hasToken()) return;
    getProfile()
      .then((profile) => setUser(profile))
      .catch((err) => { if (err.response?.status === 401) { logoutService(); setUserState(null); } })
      .finally(() => setChecking(false));
  }, []);

  const logout = () => {
    logoutService();
    setUserState(null);
  };

  return (
    <AuthContext.Provider value={{
      user, setUser, logout, checking,
      loading: checking,
      isAuthenticated: !!user,
      isStaff: !!user?.is_staff,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return context;
}
