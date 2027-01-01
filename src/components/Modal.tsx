import { useEffect, useRef, type ReactNode } from "react";

/**
 * Ventana sobre la pantalla con su título. Se cierra con Escape, con el botón o tocando fuera; al abrirse
 * lleva el foco al primer campo y al cerrarse lo devuelve a donde estaba.
 */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  // onClose suele llegar como función nueva en cada render: se guarda aparte para no reenfocar al escribir.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const first = panel.current?.querySelector<HTMLElement>("input, textarea, select") ?? panel.current?.querySelector<HTMLElement>("button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[color-mix(in_srgb,var(--ink)_55%,transparent)] backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="max-h-[92dvh] w-full overflow-y-auto bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:max-w-xl sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4 border-b-[1.5px] border-[var(--line)] pb-4">
          <h2 id="modal-title" className="display text-3xl leading-none">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-mr-2 -mt-1 flex size-10 items-center justify-center text-2xl hover:bg-[var(--ink)] hover:text-white"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
