/** Mostrato subito durante il passaggio tra le sezioni dell'area ristorante. */
export default function AdminLoading() {
  return (
    <div className="p-4 sm:p-6 lg:p-8" role="status" aria-live="polite">
      <p className="text-sm font-semibold text-brand">Apro la sezione…</p>
      <div aria-hidden="true" className="mt-5 max-w-3xl space-y-4">
        <div className="h-8 w-52 rounded-lg bg-canvas-deep" />
        <div className="h-4 w-full max-w-md rounded-lg bg-canvas-deep" />
        <div className="h-36 rounded-2xl border border-line bg-surface" />
        <div className="h-24 rounded-2xl border border-line bg-surface" />
      </div>
    </div>
  );
}
