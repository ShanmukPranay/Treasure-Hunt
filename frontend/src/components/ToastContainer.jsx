import { useState, useCallback } from "react";
import Toast from "./Toast";

let toastId = 0;

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = ++toastId;
    setToasts((t) => [...t, { id, message, type }]);
  }, []);

  // Expose globally so any component can call window.showToast("msg", "success")
  if (typeof window !== "undefined") {
    window.showToast = addToast;
  }

  const removeToast = (id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  };

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
      ))}
    </div>
  );
}