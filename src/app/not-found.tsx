import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center">
      <p className="font-display text-6xl font-semibold text-brand">404</p>
      <h1 className="mt-4 text-2xl">Pagina non trovata</h1>
      <p className="mt-2 max-w-sm text-muted">
        L&apos;indirizzo che hai aperto non esiste o non è più disponibile.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-brand-contrast"
      >
        Torna alla home
      </Link>
    </div>
  );
}
