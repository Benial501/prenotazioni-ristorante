"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChartNoAxesCombined, ClipboardList, Utensils, Clock3, Settings, ExternalLink, LogOut, Menu, X } from "lucide-react";
import { AdminGuide } from "./AdminGuide";

/**
 * Menu di navigazione dell'area ristorante.
 * Le voci usano parole che un ristoratore riconosce: niente termini
 * tecnici, niente inglese.
 */

const LINKS = [
  { href: "/admin", label: "Riepilogo", shortLabel: "Riepilogo", icon: ChartNoAxesCombined, exact: true },
  { href: "/admin/ordini", label: "Ordini", shortLabel: "Ordini", icon: ClipboardList },
  { href: "/admin/menu", label: "Menu e prodotti", shortLabel: "Menu", icon: Utensils },
  { href: "/admin/orari", label: "Orari e ritiri", shortLabel: "Orari", icon: Clock3 },
  { href: "/admin/impostazioni", label: "Impostazioni ristorante", shortLabel: "Impostazioni", icon: Settings },
];

export function AdminSidebar({
  restaurantName,
  restaurantSlug,
}: {
  restaurantName: string;
  restaurantSlug: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    href === "/admin/menu" && pathname.startsWith("/admin/prodotti/")
      ? true
      : exact ? pathname === href : pathname.startsWith(href);

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Sezioni dell'area ristorante">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={() => setMobileOpen(false)}
          aria-current={isActive(link.href, link.exact) ? "page" : undefined}
          className={[
            "flex items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium transition-colors",
            isActive(link.href, link.exact)
              ? "bg-brand text-brand-contrast"
              : "text-ink hover:bg-canvas-deep",
          ].join(" ")}
        >
          <link.icon size={20} strokeWidth={1.8} aria-hidden="true" />
          {link.label}
        </Link>
      ))}

      <Link
        href={`/r/${restaurantSlug}`}
        target="_blank"
        className="mt-3 flex items-center gap-3 rounded-xl border border-line px-3.5 py-3 text-[15px] font-medium text-muted hover:bg-canvas-deep"
      >
        <ExternalLink size={20} strokeWidth={1.8} aria-hidden="true" />
        Vedi il sito pubblico
      </Link>

      <button
        type="button"
        onClick={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          router.push("/accedi");
          router.refresh();
        }}
        className="mt-2 flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[15px] font-medium text-muted hover:bg-canvas-deep"
      >
        <LogOut size={20} strokeWidth={1.8} aria-hidden="true" />
        Esci dall’account
      </button>
    </nav>
  );

  return (
    <>
      {/* Barra superiore su smartphone */}
      <div className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 lg:hidden no-print">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="menu-admin"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-line text-xl"
        >
          {mobileOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
          <span className="sr-only">{mobileOpen ? "Chiudi" : "Apri"} il menu di navigazione</span>
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-semibold">
            {restaurantName}
          </p>
          <p className="text-xs text-muted">Area ristorante</p>
        </div>
      </div>

      <div className="fixed right-4 top-3 z-40 lg:right-6 lg:top-5 no-print"><AdminGuide /></div>

      {mobileOpen && (
        <div id="menu-admin" className="border-b border-line bg-surface p-4 lg:hidden no-print">
          {nav}
        </div>
      )}

      <nav
        aria-label="Navigazione rapida dell'area ristorante"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] lg:hidden no-print"
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-label={link.label}
            aria-current={isActive(link.href, link.exact) ? "page" : undefined}
            className={[
              "flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 px-0.5 text-[10px] font-medium leading-tight transition-colors",
              isActive(link.href, link.exact) ? "text-brand" : "text-muted hover:text-ink",
            ].join(" ")}
          >
            <link.icon size={21} strokeWidth={isActive(link.href, link.exact) ? 2.4 : 1.8} aria-hidden="true" />
            <span className="truncate max-w-full">{link.shortLabel}</span>
          </Link>
        ))}
      </nav>

      {/* Colonna laterale su schermi grandi */}
      <aside className="hidden w-72 shrink-0 border-r border-line bg-surface lg:block no-print">
        <div className="sticky top-0 flex h-dvh flex-col p-5">
          <div className="mb-6">
            <p className="font-display text-xl font-semibold">{restaurantName}</p>
            <p className="text-sm text-muted">Area ristorante</p>
          </div>
          {nav}
          <p className="mt-auto pt-6 text-xs leading-relaxed text-faint">
            Versione BETA. Le modifiche che fai qui sono immediatamente
            visibili sul sito pubblico.
          </p>
        </div>
      </aside>
    </>
  );
}
