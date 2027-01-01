import type { ReactNode } from "react";

/** Título de sección con la raya de tinta debajo. */
export function SectionTitle({ id, children, aside }: { id: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b-[1.5px] border-[var(--line)] pb-3">
      <h2 id={id} className="display text-2xl leading-none tracking-[-0.04em] sm:text-[1.75rem]">
        {children}
      </h2>
      {aside}
    </div>
  );
}
