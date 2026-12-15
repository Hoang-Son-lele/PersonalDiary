import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";
import { LogOut, PenLine } from "lucide-react";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/lora/600.css";
import "@fontsource/lora/500-italic.css";
import "./style.css";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { FeedbackProvider, useFeedback } from "./contexts/FeedbackContext";
import { DiaryProvider } from "./contexts/DiaryContext";
import { Brand } from "./components/Brand";
import Account from "./pages/Account";
import Collection from "./pages/Collection";
import Entry from "./pages/Entry";
import Editor from "./pages/Editor";
import MoodAnalytics from "./pages/MoodAnalytics/MoodAnalytics";

function Layout() {
  const { user, logout } = useAuth();
  const { confirm } = useFeedback();
  const { pathname } = useLocation();
  return (
    <>
      <header>
        <Brand />
        <nav>
          {user && <NavLink to="/mine">Của tôi</NavLink>}
          {user && <NavLink to="/moods">Thống kê</NavLink>}
          <NavLink to="/discover">Khám phá</NavLink>
        </nav>
        {user ? (
          <>
            <Link className="primary" to="/new">
              <PenLine />
              Viết bài
            </Link>
            <button
              onClick={async () => {
                const ok = await confirm({
                  title: "Đăng xuất?",
                  message: "Bạn muốn đăng xuất khỏi tài khoản này?",
                  confirmLabel: "Đăng xuất",
                });
                if (ok) logout();
              }}
              title={"Đăng xuất · " + user.fullName}
              aria-label="Đăng xuất"
            >
              <LogOut />
            </button>
          </>
        ) : (
          <Link to="/login">Đăng nhập</Link>
        )}
      </header>
      <main className="wrap" key={pathname}>
        <Outlet />
      </main>
    </>
  );
}

function RequireAuth({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/mine" replace /> : children;
}

function ReadEntry() {
  const { id } = useParams();
  const { user } = useAuth();
  if (!/^[a-f0-9]{24}$/i.test(id || "")) {
    return <Navigate to={user ? "/mine" : "/login"} replace />;
  }
  return <Entry id={id} />;
}

function App() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestOnly>
            <Account key="login" />
          </GuestOnly>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnly>
            <Account key="register" register />
          </GuestOnly>
        }
      />
      <Route element={<Layout />}>
        <Route
          path="/mine"
          element={
            <RequireAuth>
              <DiaryProvider personal>
                <Collection />
              </DiaryProvider>
            </RequireAuth>
          }
        />
        <Route
          path="/discover"
          element={
            <DiaryProvider personal={false}>
              <Collection />
            </DiaryProvider>
          }
        />
        <Route
          path="/moods"
          element={
            <RequireAuth>
              <MoodAnalytics />
            </RequireAuth>
          }
        />
        <Route
          path="/new"
          element={
            <RequireAuth>
              <Editor />
            </RequireAuth>
          }
        />
        <Route path="/read/:id" element={<ReadEntry />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={user ? "/mine" : "/login"} replace />}
      />
    </Routes>
  );
}

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <FeedbackProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </FeedbackProvider>
  </BrowserRouter>,
);
