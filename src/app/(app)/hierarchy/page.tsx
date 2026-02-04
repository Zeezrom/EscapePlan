import { redirect } from "next/navigation";

import { getAppContext } from "@/server/appContext";
import { getDemoDataset, type DemoTribe } from "@/server/demoDataset";
import { prisma } from "@/server/db";
import { DemoHierarchyClient } from "./demo-hierarchy-client";
import { HierarchyTree } from "@/components/HierarchyTree";

export default async function HierarchyPage() {
  const ctx = await getAppContext().catch(() => null);
  if (!ctx) redirect("/redeem-invite");

  if (ctx.kind === "demo") {
    const demoData = getDemoDataset();
    return (
      <div className="space-y-4">
        <h1 className="text-lg font-semibold text-slate-100">Hierarchy</h1>
        <DemoHierarchyClient
          villageName={demoData.village.name}
          villageTagline={demoData.village.tagline}
          villageLeaderHandle={demoData.village.leaderHandle}
          baseTribes={demoData.tribes satisfies DemoTribe[]}
          yourHandle={ctx.handle}
          yourTribeId={ctx.tribeId ?? null}
        />
      </div>
    );
  }

  if (!ctx.villageId) redirect("/redeem-invite");

  const [village, yourTribeMembership, villageLeader, tribes] = await Promise.all([
    prisma.village.findUnique({
      where: { id: ctx.villageId },
      select: { id: true, name: true, description: true },
    }),
    prisma.tribeMembership.findUnique({
      where: { userId: ctx.userId },
      select: { tribeId: true },
    }),
    prisma.villageMembership.findFirst({
      where: { villageId: ctx.villageId, role: "CHIEF_ADMIN" },
      orderBy: { createdAt: "asc" },
      select: { user: { select: { handle: true, name: true } } },
    }),
    prisma.tribe.findMany({
      where: { villageId: ctx.villageId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        description: true,
        leader: { select: { handle: true, name: true } },
        _count: { select: { memberships: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-slate-100">Hierarchy</h1>
      <HierarchyTree
        villageName={village?.name ?? "Your village"}
        villageTagline={village?.description ?? null}
        villageLeaderHandle={villageLeader?.user.handle ?? null}
        yourTribeId={yourTribeMembership?.tribeId ?? null}
        tribes={tribes.map((t) => ({
          id: t.id,
          name: t.name,
          description: t.description ?? null,
          chiefHandle: t.leader?.handle ?? null,
          memberCount: t._count.memberships,
        }))}
        showTribeLinks
      />
    </div>
  );
}

