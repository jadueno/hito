import type { ButtonHTMLAttributes, ReactNode } from "react";

type Tone = "ink" | "plain" | "danger";

const TONES: Record<Tone, string> = {
  ink: "bg-[var(--ink)] text-white border-[var(--line)] hover:bg-[var(--cobalt)] hover:border-[var(--cobalt)]",
  plain: "bg-white text-[var(--ink)] border-[var(--line)] hover:bg-[var(--ink)] hover:text-white",
  danger: "bg-transparent text-[var(--hot-text)] border-transparent underline decoration-2 underline-offset-4 hover:bg-[var(--hot)] hover:text-[var(--ink)] hover:no-underline",
};

export function Button({ tone = "plain", className = "", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-12 items-center justify-center gap-2 border-[1.5px] px-5 text-[0.9375rem] font-extrabold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 ${TONES[tone]} ${className}`}
      {...props}
    />
  );
}

export const inputClass =
  "w-full min-h-12 border-[1.5px] border-[var(--line)] bg-white px-3 py-2 text-base font-semibold text-[var(--ink)] placeholder:font-normal placeholder:text-[var(--placeholder)] focus:border-[var(--cobalt)] focus:outline-none";

/** Etiqueta y campo. La ayuda va fuera de la etiqueta, para que el nombre del campo sea solo la etiqueta. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5">
        <span className="text-[0.8125rem] font-bold text-[var(--ink-2)]">{label}</span>
        {children}
      </label>
      {hint && <span className="text-xs text-[var(--ink-3)]">{hint}</span>}
    </div>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="border-l-4 border-[var(--hot)] bg-[color-mix(in_srgb,var(--hot)_10%,white)] px-3 py-2 text-sm font-semibold">
      {children}
    </p>
  );
}

/** La marca: la palabra, negrísima. */
export function BrandMark({ className = "" }: { className?: string }) {
  return <span className={`display text-[1.375rem] leading-none tracking-[-0.04em] ${className}`}>Hito</span>;
}
