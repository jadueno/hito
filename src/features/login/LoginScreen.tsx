import { useState, type FormEvent } from "react";
import { login } from "../../data/api";
import { BrandMark, Button, ErrorText, Field, inputClass } from "../../components/ui";

const REPO_URL = "https://github.com/jadueno/hito";

/** Entrada a la única cuenta de esta instalación. Quien quiera su propio Hito, se lo instala del repo. */
export function LoginScreen({ onSignedIn }: { onSignedIn: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(username.trim(), password);
      onSignedIn();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <section className="flex flex-col justify-between gap-10 bg-[var(--cobalt)] p-6 text-white sm:p-10 lg:p-16">
        <BrandMark />
        <div>
          <h1 className="display text-[clamp(3.5rem,10vw,8rem)] leading-[0.85] tracking-[-0.06em]">
            El año,
            <br />
            hito a hito.
          </h1>
          <p className="mt-6 max-w-md text-[1.0625rem] leading-relaxed text-white/85">Metas con cifra, un plan por trimestres y, cada vez que apuntas, si vas por delante o por detrás.</p>
        </div>
        <div className="grid grid-cols-4 gap-1" aria-hidden="true">
          <span className="h-3 bg-[var(--cobalt)] outline outline-[1.5px] outline-white" />
          <span className="h-3 bg-[var(--volt)]" />
          <span className="h-3 bg-[var(--hot)]" />
          <span className="h-3 bg-[var(--ink)]" />
        </div>
      </section>

      <section className="flex flex-col justify-center gap-8 p-6 sm:p-10 lg:p-16">
        <div>
          <h2 className="display text-5xl leading-none tracking-[-0.05em]">Entrar</h2>
        </div>
        <form onSubmit={submit} className="flex max-w-sm flex-col gap-5">
          <Field label="Usuario">
            <input className={inputClass} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={username} onChange={(e) => setUsername(e.target.value)} required />
          </Field>
          <Field label="Contraseña">
            <input className={inputClass} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <ErrorText>{error}</ErrorText>
          <Button tone="ink" type="submit" disabled={busy}>
            {busy ? "Entrando…" : "Entrar →"}
          </Button>
        </form>
        <p className="max-w-sm border-t border-[var(--line-soft)] pt-5 text-sm leading-relaxed text-[var(--ink-2)]">
          Esta instalación es personal. ¿Quieres tu propio Hito? El código está en{" "}
          <a className="font-bold underline decoration-[var(--cobalt)] decoration-2 underline-offset-4" href={REPO_URL}>
            GitHub
          </a>{" "}
          y se monta en tu servidor en unos minutos.
        </p>
      </section>
    </main>
  );
}
