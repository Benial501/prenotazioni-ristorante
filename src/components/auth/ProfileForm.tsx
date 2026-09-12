"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Profile = { email: string; firstName: string; lastName: string; phone: string };

export function ProfileForm({ user }: { user: Profile }) {
  const router = useRouter();
  const [profile, setProfile] = useState(user);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
    const data = await response.json();
    setMessage(response.ok ? "Dati salvati." : (data.errors ?? ["Controlla i dati."]).join(" "));
    setBusy(false); router.refresh();
  }
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/demo"); router.refresh(); }
  return <form onSubmit={save} className="space-y-4 rounded-[1.5rem] bg-surface p-5 shadow-[var(--shadow-soft)]">
    {([ ["firstName", "Nome", "given-name", "text"], ["lastName", "Cognome", "family-name", "text"], ["phone", "Telefono", "tel", "tel"], ["email", "Email", "email", "email"] ] as const).map(([key,label,autoComplete,type]) => <label key={key} className="block text-sm font-semibold">{label}<input required type={type} autoComplete={autoComplete} value={profile[key]} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-line px-3.5 text-base outline-none focus:border-brand" /></label>)}
    {message && <p role="status" className="rounded-xl bg-brand-soft px-3.5 py-3 text-sm font-medium text-brand">{message}</p>}
    <button disabled={busy} className="h-12 w-full rounded-xl bg-brand font-semibold text-brand-contrast disabled:opacity-60">{busy ? "Salvataggio…" : "Salva dati"}</button>
    <button type="button" onClick={logout} className="h-11 w-full rounded-xl border border-line font-semibold text-muted">Esci dall’account</button>
  </form>;
}
