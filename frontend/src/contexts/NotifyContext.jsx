import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import "../components/Feedback/feedback.css";

const NotifyContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function NotifyProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const nextId = useRef(1);
  const timers = useRef(new Map());
  const resolver = useRef(null);
  const cancelBtnRef = useRef(null);

  const dismissToast = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((list) => list.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (message, type = "success") => {
      const id = nextId.current++;
      setToasts((list) => [...list, { id, message, type }]);
      const timer = setTimeout(() => dismissToast(id), 3500);
      timers.current.set(id, timer);
    },
    [dismissToast],
  );

  const closeDialog = useCallback((result) => {
    const resolve = resolver.current;
    resolver.current = null;
    setDialog(null);
    if (resolve) resolve(result);
  }, []);

  const confirm = useCallback((options) => {
    if (resolver.current) {
      resolver.current(false);
      resolver.current = null;
    }

    const config =
      typeof options === "string"
        ? { title: "Xác nhận", message: options }
        : options;

    return new Promise((resolve) => {
      resolver.current = resolve;
      setDialog({
        title: config.title || "Xác nhận",
        message: config.message || "",
        confirmText: config.confirmText || "Xác nhận",
        cancelText: config.cancelText || "Hủy",
        danger: Boolean(config.danger),
      });
    });
  }, []);

  useEffect(() => {
    if (!dialog) return;

    cancelBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeDialog(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dialog, closeDialog]);

  useEffect(() => {
    return () => {
      for (const timer of timers.current.values()) clearTimeout(timer);
      timers.current.clear();
      if (resolver.current) resolver.current(false);
    };
  }, []);

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <NotifyContext.Provider value={value}>
      {children}

      {toasts.length > 0 && (
        <div className="toast-stack" aria-live="polite" aria-atomic="false">
          {toasts.map((item) => {
            const Icon = ICONS[item.type] || Info;
            return (
              <div key={item.id} className={`toast toast-${item.type}`}>
                <Icon aria-hidden="true" />
                <span>{item.message}</span>
                <button
                  type="button"
                  className="toast-close"
                  aria-label="Đóng thông báo"
                  onClick={() => dismissToast(item.id)}
                >
                  <X />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {dialog && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDialog(false);
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
          >
            <h2 id="confirm-modal-title">{dialog.title}</h2>
            <p>{dialog.message}</p>
            <div className="modal-actions">
              <button
                ref={cancelBtnRef}
                type="button"
                className="modal-cancel"
                onClick={() => closeDialog(false)}
              >
                {dialog.cancelText}
              </button>
              <button
                type="button"
                className={dialog.danger ? "danger" : "primary"}
                onClick={() => closeDialog(true)}
              >
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotifyContext.Provider>
  );
}

export function useNotify() {
  const ctx = useContext(NotifyContext);
  if (!ctx) {
    throw new Error("useNotify must be used inside NotifyProvider");
  }
  return ctx;
}
