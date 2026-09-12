"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { customerNextPath } from "@/lib/auth-validation";

type Mode = "login" | "register";

export function AuthPanel({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors([]);
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, next: nextPath }),
      });
      const data = await response.json();
      if (!response.ok) return setErrors(data.errors ?? ["Controlla i dati e riprova."]);
      router.push(mode === "register" ? customerNextPath(nextPath) : data.redirectTo);
      router.refresh();
    } catch {
      setErrors(["Connessione non riuscita. Riprova."]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-[1.75rem] bg-surface p-5 shadow-[var(--shadow-lift)] sm:p-7">
      <div className="grid grid-cols-2 rounded-xl bg-canvas p-1">
        {(["login", "register"] as const).map((item) => (
          <button key={item} type="button" onClick={() => { setMode(item); setErrors([]); }} className={`rounded-lg px-3 py-2.5 font-semibold ${mode === item ? "bg-surface shadow-sm" : "text-muted"}`}>
            {item === "login" ? "Accedi" : "Crea account"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "register" && (
          <div className="grid grid-cols-2 gap-3">
            <AuthField name="firstName" label="Nome" autoComplete="given-name" />
            <AuthField name="lastName" label="Cognome" autoComplete="family-name" />
          </div>
        )}
        <AuthField name="email" label="Email" type="email" autoComplete="email" />
        {mode === "register" && <AuthField name="phone" label="Telefono" type="tel" autoComplete="tel" />}
        <AuthField name="password" label="Password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} hint={mode === "register" ? "Almeno 8 caratteri" : undefined} />

        {errors.length > 0 && <div role="alert" className="rounded-xl bg-[#fdf2f2] px-3.5 py-3 text-sm font-medium text-[#b91c1c]">{errors.join(" ")}</div>}

        <button disabled={busy} className="h-13 w-full rounded-xl bg-brand px-5 font-semibold text-brand-contrast disabled:opacity-60">
          {busy ? "Attendi…" : mode === "login" ? "Accedi" : "Crea il mio account"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-faint"><span className="h-px flex-1 bg-line" />oppure<span className="h-px flex-1 bg-line" /></div>
      <Link href={customerNextPath(nextPath)} className="flex h-12 items-center justify-center rounded-xl border border-line font-semibold hover:bg-canvas">
        Continua come ospite
      </Link>
      <p className="mt-4 text-center text-xs leading-relaxed text-muted">L’account serve solo a ritrovare i tuoi dati già compilati al prossimo ordine.</p>
    </div>
  );
}

function AuthField({ name, label, type = "text", autoComplete, hint }: { name: string; label: string; type?: string; autoComplete: string; hint?: string }) {
  return <label className="block text-sm font-semibold"><span>{label}</span><input required name={name} type={type} autoComplete={autoComplete} className="mt-1.5 h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-base outline-none focus:border-brand" />{hint && <span className="mt-1 block text-xs font-normal text-muted">{hint}</span>}</label>;
}
