"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import type { ClientAccountView } from "@/types";

const ICONS = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v9h13v-9",
  menu: "M5 7h14M5 12h14M5 17h9",
  cart: "M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.1a2 2 0 0 0 2-1.5L20 8H6",
  shop: "M4 9h16M6 9V5h12v4M6 9v10h12V9M9 19v-5h6v5",
};

export function AppBottomNav({ slug, account }: { slug: string; account: ClientAccountView | null }) {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const base = `/r/${slug}`;
  const links = [
    { href: base, label: "Home", icon: "home", active: pathname === base },
    { href: `${base}/menu`, label: "Menu", icon: "menu", active: pathname.includes("/menu") },
    { href: `${base}/carrello`, label: "Carrello", icon: "cart", active: pathname.includes("/carrello") || pathname.includes("/checkout") },
    {
      href: account?.role === "RESTAURANT" ? "/admin/ordini" : account ? "/profilo" : `/accedi?next=${base}/menu`,
      label: account?.role === "RESTAURANT" ? "Ordini" : account ? "Profilo" : "Accedi",
      icon: "shop",
      active: false,
    },
  ] as const;

  return (
    <nav className="app-bottom-nav no-print" aria-label="Navigazione principale">
      {links.map((link) => (
        <Link
          key={link.label}
          href={link.href}
          className={link.active ? "is-active" : undefined}
          aria-current={link.active ? "page" : undefined}
        >
          <span className="relative">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d={ICONS[link.icon]} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              {link.icon === "cart" && <><circle cx="10" cy="19.5" r="1.2" fill="currentColor" /><circle cx="17" cy="19.5" r="1.2" fill="currentColor" /></>}
            </svg>
            {link.icon === "cart" && itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-brand-contrast">
                {itemCount}
              </span>
            )}
          </span>
          <span>{link.label}</span>
        </Link>
      ))}
    </nav>
  );
}
