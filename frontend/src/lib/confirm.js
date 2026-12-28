// Global promise-based confirm helper.
// Renders via ConfirmModalHost mounted in App.jsx.

let listener = null;

export function setConfirmListener(fn) {
  listener = fn;
}

export function confirmDialog({ title, message, confirmLabel = "Yes", cancelLabel = "Cancel" }) {
  return new Promise((resolve) => {
    if (!listener) {
      // Fallback
      const ok = window.confirm(message || title || "Are you sure?");
      resolve(ok);
      return;
    }
    listener({
      title,
      message,
      confirmLabel,
      cancelLabel,
      onConfirm: () => { listener(null); resolve(true); },
      onCancel: () => { listener(null); resolve(false); }
    });
  });
}