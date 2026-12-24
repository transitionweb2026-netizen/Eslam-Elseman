"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Matches the close animation in app/globals.css. */
const EXIT_MS = 260;

type Props = {
  /** Render and show the modal. Set back to false from `onClose`. */
  open: boolean;
  /** Called once the modal has finished closing (button, Escape or backdrop). */
  onClose: () => void;
  /** Id of the element that names the modal (usually its heading). */
  labelledBy: string;
  closeLabel: string;
  size?: "lg" | "md" | "sm";
  tone?: "light" | "dark";
  /** Classes for the scrolling body inside the panel. */
  bodyClassName?: string;
  children: ReactNode;
};

/**
 * Reusable modal built on the native <dialog>: focus is trapped and restored by
 * the browser, the rest of the page is inert, Escape and a backdrop click close
 * it, and the page behind is scroll-locked (see `.modal` in globals.css).
 * Closing plays an exit animation first (skipped with reduced motion).
 */
export function Modal({ open, onClose, labelledBy, closeLabel, size = "lg", tone = "light", bodyClassName, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const exitTimer = useRef<number | undefined>(undefined);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    if (!dialog.open) {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.removeAttribute("data-closing");
      dialog.showModal();
      closeRef.current?.focus();
    }
    // Leaving the page (or hiding it) must never leave an open modal behind.
    return () => {
      window.clearTimeout(exitTimer.current);
      if (dialog.open) dialog.close();
    };
  }, [open]);

  const requestClose = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open || dialog.hasAttribute("data-closing")) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dialog.setAttribute("data-closing", "");
    exitTimer.current = window.setTimeout(() => dialog.close(), reduced ? 0 : EXIT_MS);
  };

  const handleClose = () => {
    window.clearTimeout(exitTimer.current);
    dialogRef.current?.removeAttribute("data-closing");
    onClose();
    const target = returnFocus.current;
    returnFocus.current = null;
    if (target?.isConnected) target.focus({ preventScroll: true });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={labelledBy}
      className={cn("modal", size !== "lg" && `modal--${size}`, tone === "dark" && "modal--dark tone-dark")}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={handleClose}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        // Only a press that starts and ends on the backdrop closes the modal.
        if (pressedBackdrop.current && event.target === event.currentTarget) requestClose();
        pressedBackdrop.current = false;
      }}
    >
      {open && (
        <div className="modal__panel">
          <button
            ref={closeRef}
            type="button"
            onClick={requestClose}
            aria-label={closeLabel}
            className="modal__close cut-blade grid size-11 place-items-center bg-ink text-lemon shadow-lg transition-colors duration-300 [--cut:8px] hover:bg-gold hover:text-ink"
          >
            <X aria-hidden className="size-5" strokeWidth={1.8} />
          </button>
          <div className={cn("modal__body", bodyClassName)}>{children}</div>
        </div>
      )}
    </dialog>
  );
}
