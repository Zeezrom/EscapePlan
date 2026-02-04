import Link from "next/link";
import { redirect } from "next/navigation";

import { getAppContext } from "@/server/appContext";
import { DemoAdminPanel } from "./demo-admin-panel";

export default async function AdminHomePage() {
  const ctx = await getAppContext().catch(() => null);
  if (!ctx) redirect("/redeem-invite");

  if (!ctx.isAdmin) redirect("/village");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-xs font-semibold tracking-wide text-slate-300">
          ADMIN CONSOLE
        </div>
        <div className="mt-1 text-lg font-semibold text-slate-50">
          Village administration
        </div>
        <div className="mt-1 text-sm text-slate-300">
          Create tribes, manage invites, post news, and handle moderation.
        </div>
      </div>

      {ctx.kind === "demo" ? (
        <DemoAdminPanel />
      ) : (
        <div className="space-y-3">
          <Link
            href="/admin/invites"
            className="block rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4 hover:bg-slate-950/60"
          >
            <div className="text-sm font-semibold text-slate-100">Invites</div>
            <div className="mt-1 text-sm text-slate-300">
              Generate invite codes, set usage limits and expiry.
            </div>
          </Link>

          <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4 text-sm text-slate-300">
            TODO (DB): Tribes management, Bulletin posting, Moderation queue, Audit logs.
          </div>
        </div>
      )}
    </div>
  );
}

