import Link from "next/link";

import { getAppContext } from "@/server/appContext";

export async function MobileNav() {
  const ctx = await getAppContext().catch(() => null);
  const isAdmin = ctx?.isAdmin ?? false;

  const items = [
    { href: "/village", label: "Home" },
    { href: "/hierarchy", label: "Village" },
    { href: "/tribe", label: "Tribe" },
    ...(isAdmin ? [{ href: "/items", label: "Items" }] : []),
    { href: "/marketplace", label: "Market" },
    { href: "/governance", label: "Gov" },
    { href: "/bulletins", label: "News" },
    { href: "/settings/profile", label: "Profile" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-800/70 bg-black/40 backdrop-blur">
      <div className="mx-auto max-w-md px-2 py-3 text-sm">
        <div className="flex items-center gap-2 overflow-x-auto px-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className="whitespace-nowrap rounded-lg border border-transparent px-3 py-1 text-slate-200 hover:border-slate-700/60 hover:bg-white/5 hover:text-white"
          >
            {it.label}
          </Link>
        ))}
        </div>
      </div>
    </nav>
  );
}

