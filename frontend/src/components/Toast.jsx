import { useEffect } from "react";

export default function Toast({ message, type = "info", onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose?.();
    }, 2800);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type}`} onClick={onClose}>
      <span>{type === "success" ? "✅" : type === "error" ? "❌" : "💡"}</span>
      <span>{message}</span>
    </div>
  );
}