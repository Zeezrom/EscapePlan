import Link from "next/link";
import { redirect } from "next/navigation";

import { getAppContext } from "@/server/appContext";
import { getDemoDataset } from "@/server/demoDataset";
import { prisma } from "@/server/db";
import { DemoChannelsClient } from "@/app/(app)/village/demo-channels-client";
import { DemoTribeDashboardClient } from "./demo-tribe-dashboard-client";

export default async function TribeDashboardPage() {
  const ctx = await getAppContext().catch(() => null);
  if (!ctx) redirect("/redeem-invite");

  if (ctx.kind === "demo") {
    const data = getDemoDataset();
    const tribe = ctx.tribeId ? data.tribes.find((t) => t.id === ctx.tribeId) : null;
    const tribeChannels = ctx.tribeId
      ? data.channels.filter((c) => c.scope === "tribe" && c.tribeId === ctx.tribeId)
      : [];

    return (
      <div className="space-y-4">
        <div className="flex items-end justify-between">
          <h1 className="text-lg font-semibold text-slate-100">Tribe</h1>
          {ctx.tribeId ? (
            <Link className="ep-link text-sm" href={`/tribe/${ctx.tribeId}`}>
              Tribe page →
            </Link>
          ) : null}
        </div>

        {!ctx.tribeId || !tribe ? (
          <section className="ep-panel rounded-2xl p-4">
            <div className="text-sm font-semibold text-slate-100">No tribe yet</div>
            <div className="mt-1 text-sm text-slate-300">
              Pick a tribe to unlock tribe channels, votes, and local bulletins.
            </div>
            <div className="mt-3">
              <Link
                href="/settings/profile/edit"
                className="ep-btn-primary inline-flex w-full items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold text-white"
              >
                Choose a tribe
              </Link>
            </div>
          </section>
        ) : (
          <>
            <section className="ep-panel rounded-2xl p-4">
              <div className="text-xs font-semibold tracking-wide text-slate-400">
                YOUR TRIBE
              </div>
              <div className="mt-1 text-lg font-semibold text-slate-50">{tribe.name}</div>
              <div className="mt-1 text-sm text-slate-300">{tribe.description}</div>
              <div className="mt-2 text-xs text-slate-400">
                Chief: <span className="font-mono">@{tribe.leaderHandle}</span>
              </div>
            </section>

            <section className="ep-panel rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-100">Tribe chats</div>
                <div className="text-xs text-slate-400">
                  {tribeChannels.length} channels
                </div>
              </div>
              <div className="mt-3">
                <DemoChannelsClient
                  channels={tribeChannels.map((c) => ({
                    id: c.id,
                    name: c.name,
                    scope: "tribe" as const,
                    blurb: c.blurb,
                  }))}
                />
              </div>
            </section>

            <DemoTribeDashboardClient tribeId={ctx.tribeId} handle={ctx.handle} />
          </>
        )}
      </div>
    );
  }

  // DB mode
  const membership = await prisma.tribeMembership.findUnique({
    where: { userId: ctx.userId },
    select: { tribeId: true },
  });
  if (!membership?.tribeId) {
    return (
      <div className="space-y-4">
        <h1 className="text-lg font-semibold text-slate-100">Tribe</h1>
        <section className="ep-panel rounded-2xl p-4">
          <div className="text-sm font-semibold text-slate-100">No tribe yet</div>
          <div className="mt-1 text-sm text-slate-300">
            TODO: join a tribe (MVP currently allows 0..1).
          </div>
        </section>
      </div>
    );
  }

  const [tribe, channels, bulletins, proposals] = await Promise.all([
    prisma.tribe.findUnique({
      where: { id: membership.tribeId },
      select: {
        id: true,
        name: true,
        description: true,
        leader: { select: { handle: true } },
      },
    }),
    prisma.channel.findMany({
      where: { tribeId: membership.tribeId, type: "TEXT" },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true },
    }),
    prisma.bulletin.findMany({
      where: { tribeId: membership.tribeId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, createdAt: true },
    }),
    prisma.proposal.findMany({
      where: { tribeId: membership.tribeId, status: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, closeAt: true },
    }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-slate-100">Tribe</h1>

      <section className="ep-panel rounded-2xl p-4">
        <div className="text-xs font-semibold tracking-wide text-slate-400">
          YOUR TRIBE
        </div>
        <div className="mt-1 text-lg font-semibold text-slate-50">{tribe?.name}</div>
        {tribe?.description ? (
          <div className="mt-1 text-sm text-slate-300">{tribe.description}</div>
        ) : null}
        <div className="mt-2 text-xs text-slate-400">
          Chief:{" "}
          <span className="font-mono">
            {tribe?.leader?.handle ? `@${tribe.leader.handle}` : "Unassigned"}
          </span>
        </div>
      </section>

      <section className="ep-panel rounded-2xl p-4">
        <div className="text-sm font-semibold text-slate-100">Tribe chats</div>
        <div className="mt-3 space-y-2">
          {channels.map((c) => (
            <Link
              key={c.id}
              href={`/chat/${c.id}`}
              className="block rounded-xl border border-[color:var(--ep-border)] bg-black/20 px-3 py-2 text-sm text-slate-100 hover:bg-black/30"
            >
              #{c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <section className="ep-panel rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-100">News</div>
            <Link className="ep-link text-sm" href="/bulletins">
              View
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {bulletins.length ? (
              bulletins.map((b) => (
                <div key={b.id} className="text-sm text-slate-300">
                  {b.title}
                  <div className="mt-0.5 text-xs text-slate-500">
                    {b.createdAt.toLocaleString()}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-slate-500">No tribe bulletins yet.</div>
            )}
          </div>
        </section>

        <section className="ep-panel rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-100">Votes</div>
            <Link className="ep-link text-sm" href="/governance">
              View
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {proposals.length ? (
              proposals.map((p) => (
                <Link
                  key={p.id}
                  href={`/proposal/${p.id}`}
                  className="block text-sm text-slate-300 hover:underline"
                >
                  {p.title}
                  <div className="mt-0.5 text-xs text-slate-500">
                    Closes{" "}
                    {p.closeAt ? p.closeAt.toLocaleString() : "—"}
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-sm text-slate-500">No open proposals.</div>
            )}
          </div>
        </section>
      </section>
    </div>
  );
}

