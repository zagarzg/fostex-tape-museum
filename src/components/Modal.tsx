"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A native modal dialog: Escape, focus return and the backdrop come from the browser. Children only exist while it is open. */
export function Modal({ open, title, aside, className, onClose, children }: {
  open: boolean;
  title: string;
  /** Sits between the title and the close button. */
  aside?: ReactNode;
  className: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || ref.current?.open) return;
    ref.current?.showModal();
    closeRef.current?.focus();
  }, [open]);

  return (
    <dialog ref={ref} className={`modal ${className}`} aria-label={title} onClose={onClose} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      {open && (
        <div className="modal-body">
          <div className="flex shrink-0 items-center gap-4 pb-3">
            <h2 className="display mr-auto text-xl md:text-2xl">{title}</h2>
            {aside}
            <button ref={closeRef} type="button" className="btn btn-quiet !min-h-[44px] shrink-0 !px-3.5" onClick={() => ref.current?.close()} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
