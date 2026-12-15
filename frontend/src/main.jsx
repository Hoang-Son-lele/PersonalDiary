import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { LogOut, PenLine } from "lucide-react";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/lora/600.css";
import "@fontsource/lora/500-italic.css";
import "./style.css";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { DiaryProvider } from "./contexts/DiaryContext";
import { NotifyProvider, useNotify } from "./contexts/NotifyContext";
import { Brand } from "./components/Brand";
import Account from "./pages/Account";
import Collection from "./pages/Collection";
import Entry from "./pages/Entry";
import Editor from "./pages/Editor";
import MoodAnalytics from "./pages/MoodAnalytics/MoodAnalytics";

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    function navigate() {
      setHash(location.hash);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  const { user, logout } = useAuth();
  const { confirm, toast } = useNotify();
  const [page, id] = hash.slice(1).split("/");
  const read = page === "read" && /^[a-f0-9]{24}$/i.test(id);
  if (!user && !read && page !== "discover")
    return <Account key={page} register={page === "register"} />;
  return (
    <>
      <header>
        <Brand />
        <nav>
          {user && <a href="#mine">Của tôi</a>}
          {user && (
            <a
              href="#moods"
              aria-current={page === "moods" ? "page" : undefined}
            >
              Thống kê
            </a>
          )}
          <a href="#discover">Khám phá</a>
        </nav>
        {user ? (
          <>
            <a className="primary" href="#new">
              <PenLine />
              Viết bài
            </a>
            <button
              onClick={async () => {
                if (
                  await confirm({
                    title: "Đăng xuất",
                    message: "Bạn muốn đăng xuất khỏi tài khoản này?",
                    confirmText: "Đăng xuất",
                  })
                ) {
                  logout();
                  toast("Đã đăng xuất.", "info");
                }
              }}
              title={"Đăng xuất · " + user.fullName}
              aria-label="Đăng xuất"
            >
              <LogOut />
            </button>
          </>
        ) : (
          <a href="#login">Đăng nhập</a>
        )}
      </header>
      <main className="wrap" key={hash}>
        {read ? (
          <Entry id={id} />
        ) : page === "moods" ? (
          <MoodAnalytics />
        ) : page === "new" ? (
          <Editor />
        ) : (
          <DiaryProvider personal={page !== "discover"}>
            <Collection />
          </DiaryProvider>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <NotifyProvider>
      <App />
    </NotifyProvider>
  </AuthProvider>,
);
