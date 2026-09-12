"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import type { ClientAccountView } from "@/types";
import { House, List, ShoppingCart, UserRound } from "lucide-react";

const ICONS = { home: House, menu: List, cart: ShoppingCart, shop: UserRound };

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
            {(() => { const Icon = ICONS[link.icon]; return <Icon size={22} strokeWidth={1.8} aria-hidden="true" />; })()}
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
