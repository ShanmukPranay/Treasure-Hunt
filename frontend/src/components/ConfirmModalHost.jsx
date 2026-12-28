import { useState, useEffect } from "react";
import ConfirmModal from "./ConfirmModal";
import { setConfirmListener } from "../lib/confirm";

export default function ConfirmModalHost() {
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    setConfirmListener((d) => setDialog(d));
    return () => setConfirmListener(null);
  }, []);

  if (!dialog) return null;

  return (
    <ConfirmModal
      open={!!dialog}
      title={dialog.title}
      message={dialog.message}
      confirmLabel={dialog.confirmLabel}
      cancelLabel={dialog.cancelLabel}
      onConfirm={dialog.onConfirm}
      onCancel={dialog.onCancel}
    />
  );
}