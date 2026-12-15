import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

const FeedbackContext = createContext(null);

export const useFeedback = () => useContext(FeedbackContext);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const nextId = useRef(1);
  const resolver = useRef(null);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = "success") => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-3), { id, message, type }]);
      setTimeout(() => dismiss(id), 3600);
    },
    [dismiss],
  );

  const closeDialog = useCallback((accepted) => {
    setDialog(null);
    if (resolver.current) {
      resolver.current(accepted);
      resolver.current = null;
    }
  }, []);

  const confirm = useCallback((options) => {
    if (resolver.current) {
      resolver.current(false);
      resolver.current = null;
    }
    const config =
      typeof options === "string" ? { message: options } : options || {};
    setDialog({
      title: config.title || "Xác nhận",
      message: config.message || "",
      confirmLabel: config.confirmLabel || "Xác nhận",
      cancelLabel: config.cancelLabel || "Hủy",
      danger: Boolean(config.danger),
    });
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  useEffect(() => {
    if (!dialog) return;
    function onKeyDown(e) {
      if (e.key === "Escape") closeDialog(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog, closeDialog]);

  return (
    <FeedbackContext.Provider value={{ notify, confirm }}>
      {children}

      {toasts.length > 0 && (
        <div className="toast-stack" aria-live="polite" aria-atomic="true">
          {toasts.map((item) => (
            <div
              key={item.id}
              className={"toast toast-" + item.type}
              role={item.type === "error" ? "alert" : "status"}
            >
              {item.type === "error" ? <AlertCircle /> : <CheckCircle2 />}
              <span>{item.message}</span>
              <button
                type="button"
                className="toast-close"
                aria-label="Đóng thông báo"
                onClick={() => dismiss(item.id)}
              >
                <X />
              </button>
            </div>
          ))}
        </div>
      )}

      {dialog && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeDialog(false);
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
          >
            <h2 id="confirm-dialog-title">{dialog.title}</h2>
            {dialog.message && <p>{dialog.message}</p>}
            <div className="modal-actions">
              <button type="button" onClick={() => closeDialog(false)}>
                {dialog.cancelLabel}
              </button>
              <button
                type="button"
                className={dialog.danger ? "primary danger-fill" : "primary"}
                autoFocus
                onClick={() => closeDialog(true)}
              >
                {dialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}
