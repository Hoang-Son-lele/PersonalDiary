import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../services/api";
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!sessionStorage.getItem("token"));
  function logout() {
    sessionStorage.removeItem("token");
    setUser(null);
    location.hash = "login";
  }
  useEffect(() => {
    window.addEventListener("expired", logout);
    if (loading)
      auth
        .profile()
        .then(({ data }) => setUser(data))
        .catch(logout)
        .finally(() => setLoading(false));
    return () => window.removeEventListener("expired", logout);
  }, []);
  async function signIn({ email, password }) {
    const { data } = await auth.login({ email, password });
    sessionStorage.setItem("token", data.token);
    setUser(data.user);
    location.hash = "mine";
  }
  return (
    <AuthContext.Provider value={{ user, logout, signIn }}>
      {loading ? <p>Đang tải…</p> : children}
    </AuthContext.Provider>
  );
}
