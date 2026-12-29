"use client";

import { useEffect, useRef } from "react";
import styles from "./ConfirmDialog.module.css";

type Props = {
  open: boolean;
  title: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
  children?: React.ReactNode;
};

/** A dismissible modal (Esc, Cancel, or click outside) built on native <dialog>. */
export default function ConfirmDialog({
  open,
  title,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  busy = false,
  children,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`glass ${styles.dialog}`}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault(); // let React state close it
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onCancel(); // click on the backdrop
      }}
    >
      {open && (
        <div className={styles.body}>
          <h2 id="confirm-title">{title}</h2>
          {children}
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={onCancel}>
              {cancelLabel}
            </button>
            <button type="button" onClick={onConfirm} disabled={busy}>
              {confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
