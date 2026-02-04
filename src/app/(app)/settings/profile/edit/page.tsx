import { redirect } from "next/navigation";

import { getAppContext } from "@/server/appContext";
import { getDemoDataset } from "@/server/demoDataset";
import { prisma } from "@/server/db";
import { CharacterCreationForm } from "@/app/(app)/onboarding/profile-form";

export default async function EditProfilePage() {
  const ctx = await getAppContext().catch(() => null);
  if (!ctx) redirect("/redeem-invite");

  if (ctx.kind === "demo") {
    const data = getDemoDataset();
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
          <div className="text-xs font-semibold tracking-wide text-slate-300">
            PROFILE EDIT
          </div>
          <div className="mt-1 text-lg font-semibold text-slate-50">
            Update your loadout
          </div>
          <div className="mt-1 text-sm text-slate-300">
            Change tribe, identity, skills, and avatar.
          </div>
        </div>

        <CharacterCreationForm
          mode="demo"
          initialHandle={ctx.handle}
          initialDisplayName={ctx.displayName ?? ""}
          initialBio={ctx.bio ?? ""}
          initialTags={ctx.tags ?? []}
          initialTribeId={ctx.tribeId ?? null}
          tribes={data.tribes.map((t) => ({
            id: t.id,
            name: t.name,
            description: t.description,
            styleKey: t.styleKey,
          }))}
        />
      </div>
    );
  }

  if (!ctx.villageId) redirect("/redeem-invite");

  const [user, membership, tribes] = await Promise.all([
    prisma.user.findUnique({
      where: { id: ctx.userId },
      select: { handle: true, name: true, bio: true, tags: true, image: true },
    }),
    prisma.tribeMembership.findUnique({ where: { userId: ctx.userId } }),
    prisma.tribe.findMany({
      where: { villageId: ctx.villageId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, description: true },
      take: 50,
    }),
  ]);
  if (!user) redirect("/redeem-invite");

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-xs font-semibold tracking-wide text-slate-300">
          PROFILE EDIT
        </div>
        <div className="mt-1 text-lg font-semibold text-slate-50">
          Update your loadout
        </div>
        <div className="mt-1 text-sm text-slate-300">
          Change tribe, identity, skills, and avatar.
        </div>
      </div>

      <CharacterCreationForm
        mode="db"
        initialHandle={user.handle ?? ""}
        initialDisplayName={user.name ?? ""}
        initialBio={user.bio ?? ""}
        initialTags={user.tags ?? []}
        initialImage={user.image ?? ""}
        initialTribeId={membership?.tribeId ?? null}
        tribes={tribes}
      />
    </div>
  );
}

