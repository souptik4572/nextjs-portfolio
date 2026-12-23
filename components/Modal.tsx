"use client";
import { useEffect, useId, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { useOverlay } from "@/hooks/useOverlay";

interface ModalProps {
  open: boolean;
  /** Must be stable (wrap in useCallback). */
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

/** Accessible dialog, rendered above everything. Closes on backdrop click, Escape or the button. */
export default function Modal({ open, onClose, title, children }: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  useOverlay(open, onClose, panelRef);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  if (typeof window === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ scale: 0.95, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 24 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-background shadow-2xl focus:outline-none"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-background px-6 py-4">
              <h2 id={titleId} className="text-xl font-semibold text-foreground">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-2 grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-panel hover:text-foreground"
              >
                <X size={20} aria-hidden />
              </button>
            </div>
            <div className="px-6 py-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
