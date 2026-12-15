import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/api";
import { useFeedback } from "./FeedbackContext";
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { notify } = useFeedback();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!sessionStorage.getItem("token"));
  function logout(reason) {
    const hadSession = !!sessionStorage.getItem("token");
    sessionStorage.removeItem("token");
    setUser(null);
    navigate("/login");
    if (reason === "expired") {
      notify("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.", "error");
    } else if (hadSession && reason !== "silent") {
      notify("Đã đăng xuất.");
    }
  }
  useEffect(() => {
    function onExpired() {
      logout("expired");
    }
    window.addEventListener("expired", onExpired);
    if (loading)
      auth
        .profile()
        .then(({ data }) => setUser(data))
        .catch(() => logout("silent"))
        .finally(() => setLoading(false));
    return () => window.removeEventListener("expired", onExpired);
  }, []);
  async function signIn({ email, password }, options) {
    const { data } = await auth.login({ email, password });
    sessionStorage.setItem("token", data.token);
    setUser(data.user);
    navigate("/mine");
    if (!options?.silent) notify("Đăng nhập thành công.");
  }
  return (
    <AuthContext.Provider value={{ user, logout: () => logout(), signIn }}>
      {loading ? <p>Đang tải…</p> : children}
    </AuthContext.Provider>
  );
}
