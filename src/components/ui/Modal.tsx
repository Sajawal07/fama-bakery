import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
  className?: string;
  onKeyDown?: (event: React.KeyboardEvent) => void;
}

/**
 * Built on the native <dialog>, which gives us focus trapping, Escape to close
 * and an inert page behind it without any extra code.
 */
export function Modal({ open, ...rest }: ModalProps) {
  return <AnimatePresence>{open && <Panel key="modal" {...rest} />}</AnimatePresence>;
}

function Panel({ onClose, label, children, className, onKeyDown }: Omit<ModalProps, "open">) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const gutter = window.innerWidth - root.clientWidth;
    if (dialog && !dialog.open) dialog.showModal();
    root.style.overflow = "hidden";
    root.style.paddingRight = `${gutter}px`;
    return () => {
      root.style.overflow = "";
      root.style.paddingRight = "";
      dialog?.close();
      // the dialog has already left the page by now, so hand focus back ourselves
      opener?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      className="fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none items-end justify-center overflow-hidden bg-transparent p-0 backdrop:bg-transparent sm:items-center"
    >
      <motion.div
        aria-hidden
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 bg-[#1b0b05]/80"
      />
      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 32, scale: 0.98 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={cn("relative", className)}
      >
        {children}
      </motion.div>
    </dialog>
  );
}
