import Link from "next/link";
import { redirect } from "next/navigation";

import { getAppContext } from "@/server/appContext";

export default async function ItemsPage() {
  const ctx = await getAppContext().catch(() => null);
  if (!ctx) redirect("/redeem-invite");
  if (!ctx.isAdmin) redirect("/village");

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-slate-100">Items</h1>

      <section className="ep-panel rounded-2xl p-4">
        <div className="text-xs font-semibold tracking-wide text-slate-400">
          CHIEF CONSOLE
        </div>
        <div className="mt-1 text-lg font-semibold text-slate-50">
          Platform items & powers (coming soon)
        </div>
        <div className="mt-2 text-sm text-slate-300">
          This is where Chiefs/Admins will purchase crypto-based capabilities:
          invite token packs, village creation licenses, and other tools for running
          a strong village.
        </div>
      </section>

      <section className="ep-panel rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-slate-100">Wallet</div>
            <div className="mt-1 text-sm text-slate-300">
              Chiefs will connect a non-custodial wallet to pay for items. We never
              store private keys.
            </div>
          </div>
          <Link
            href="/settings/wallet"
            className="ep-btn-primary shrink-0 rounded-xl px-3 py-2 text-sm font-semibold text-white"
          >
            Connect
          </Link>
        </div>

        <div className="mt-3 text-xs text-slate-400">
          TODO: show connected address, balance, chain/network checks, and purchase
          history.
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="ep-panel rounded-2xl p-4">
          <div className="text-sm font-semibold text-slate-100">Invite tokens</div>
          <div className="mt-1 text-xs text-slate-400">
            Let new members enter your village.
          </div>
          <div className="mt-3 text-xs text-slate-400">TODO: purchase + mint.</div>
        </div>

        <div className="ep-panel rounded-2xl p-4">
          <div className="text-sm font-semibold text-slate-100">Village license</div>
          <div className="mt-1 text-xs text-slate-400">
            Create a new village with its own tribes.
          </div>
          <div className="mt-3 text-xs text-slate-400">TODO: purchase + create.</div>
        </div>
      </section>

      <section className="ep-panel rounded-2xl p-4">
        <div className="text-sm font-semibold text-slate-100">
          While we build this…
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <Link
            href="/admin"
            className="rounded-2xl border border-[color:var(--ep-border)] bg-black/20 p-3 text-sm font-semibold text-slate-100 hover:bg-slate-950/50"
          >
            Admin Console →
            <div className="mt-1 text-xs font-normal text-slate-300">
              Tribes, bulletins, invites
            </div>
          </Link>
          <Link
            href="/admin/invites"
            className="rounded-2xl border border-[color:var(--ep-border)] bg-black/20 p-3 text-sm font-semibold text-slate-100 hover:bg-slate-950/50"
          >
            Invites →
            <div className="mt-1 text-xs font-normal text-slate-300">
              Generate / track
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}

