import { redirect } from "next/navigation";

import { getAppContext } from "@/server/appContext";
import { getDemoDataset } from "@/server/demoDataset";
import { prisma } from "@/server/db";
import { ProfileClient } from "./profile-client";

export default async function ProfilePage() {
  const ctx = await getAppContext().catch(() => null);
  if (!ctx) redirect("/redeem-invite");

  if (ctx.kind === "demo") {
    const demoData = getDemoDataset();
    const tribeName = ctx.tribeId
      ? demoData.tribes.find((t) => t.id === ctx.tribeId)?.name ?? null
      : null;
    return (
      <div className="space-y-4">
        <h1 className="text-lg font-semibold text-slate-100">Profile</h1>
        <ProfileClient
          mode="demo"
          handle={ctx.handle}
          displayName={ctx.displayName ?? null}
          tribeName={tribeName ?? null}
          tags={ctx.tags ?? []}
          bio={ctx.bio ?? null}
        />
      </div>
    );
  }

  if (!ctx.villageId) redirect("/redeem-invite");

  const [user, membership] = await Promise.all([
    prisma.user.findUnique({
      where: { id: ctx.userId },
      select: { handle: true, name: true, bio: true, tags: true, image: true },
    }),
    prisma.tribeMembership.findUnique({ where: { userId: ctx.userId } }),
  ]);
  if (!user) redirect("/redeem-invite");

  const tribe = membership?.tribeId
    ? await prisma.tribe.findUnique({
        where: { id: membership.tribeId },
        select: { name: true },
      })
    : null;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-slate-100">Profile</h1>
      <ProfileClient
        mode="db"
        handle={user.handle ?? "new_member"}
        displayName={user.name ?? null}
        tribeName={tribe?.name ?? null}
        tags={user.tags ?? []}
        bio={user.bio ?? null}
        avatarSrc={user.image ?? null}
      />
    </div>
  );
}

