import Link from "next/link";

import { getDemoSession } from "@/server/demoMode";
import { getDemoDataset } from "@/server/demoDataset";
import { LoadoutCard } from "@/components/LoadoutCard";
import { DemoChannelsClient } from "./demo-channels-client";

export default async function VillageDashboardPage() {
  const demo = await getDemoSession();
  const demoData = demo ? getDemoDataset() : null;
  const demoTribeName =
    demo?.tribeId && demoData
      ? demoData.tribes.find((t) => t.id === demo.tribeId)?.name ?? null
      : null;

  return (
    <div className="space-y-4">
      {demo ? (
        <LoadoutCard
          mode="demo"
          handle={demo.handle}
          displayName={demo.displayName ?? null}
          tribeName={demoTribeName}
          tags={demo.tags ?? []}
        />
      ) : null}

      <section className="ep-panel rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              HOME
            </div>
            <div className="mt-1 text-lg font-semibold text-slate-50">
              Chats ready now
            </div>
            <div className="mt-1 text-sm text-slate-300">
              Jump into village and tribe channels. Keep it kind, safe, and legal.
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="ep-chip rounded-xl px-3 py-2 text-xs font-semibold text-slate-200">
              {demoData?.village.name ?? "Village"}
            </div>
            <Link className="ep-link text-sm" href="/hierarchy">
              Hierarchy
            </Link>
          </div>
        </div>

        <div className="mt-4">
          {demoData ? (
            <DemoChannelsClient
              channels={[
                ...demoData.channels
                  .filter((c) => c.scope === "village")
                  .map((c) => ({
                    id: c.id,
                    name: c.name,
                    scope: "village" as const,
                    blurb: c.blurb,
                  })),
                ...demoData.channels
                  .filter(
                    (c) =>
                      c.scope === "tribe" &&
                      (!demo?.tribeId || c.tribeId === demo.tribeId),
                  )
                  .map((c) => ({
                    id: c.id,
                    name: c.name,
                    scope: "tribe" as const,
                    blurb: c.blurb,
                  })),
              ]}
            />
          ) : (
            <div className="text-sm text-slate-300">
              TODO: load channels from DB and show unread indicators.
            </div>
          )}
        </div>
      </section>

      {demo?.villageRole === "CHIEF_ADMIN" ? (
        <Link
          href="/admin"
          className="block rounded-2xl border border-slate-700/60 bg-blue-600/20 p-4 text-sm font-semibold text-blue-200 hover:bg-blue-600/25"
        >
          Open Admin Console →
          <div className="mt-1 text-xs font-normal text-slate-300">
            Tribes, invites, and news.
          </div>
        </Link>
      ) : null}

      <section className="grid grid-cols-2 gap-3">
        <Link
          href="/marketplace"
          className="ep-panel rounded-2xl p-4 text-sm font-semibold text-slate-100 hover:bg-slate-950/60"
        >
          Marketplace
          <div className="mt-1 text-xs font-normal text-slate-300">
            Barter / token trades
          </div>
        </Link>
        <Link
          href="/governance"
          className="ep-panel rounded-2xl p-4 text-sm font-semibold text-slate-100 hover:bg-slate-950/60"
        >
          Governance
          <div className="mt-1 text-xs font-normal text-slate-300">
            Proposals & voting
          </div>
        </Link>
      </section>

      <section className="ep-panel rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-100">News</div>
          <Link className="ep-link text-sm" href="/bulletins">
            View
          </Link>
        </div>
        <div className="mt-3 text-sm text-slate-300">
          {demoData?.bulletins?.[0]?.title ??
            "Village bulletins and announcements."}
        </div>
        <div className="mt-1 text-xs text-slate-400">
          {demoData?.bulletins?.[0]?.pinned ? "Pinned bulletin" : "Latest bulletin"}
        </div>
      </section>
    </div>
  );
}

