import { NextResponse } from "next/server";

import { prisma } from "@/server/db";
import { withActor, handleApiError, parseJson, jsonError } from "@/server/api";
import { onboardingCompleteSchema } from "@/server/validation";
import { normalizeHandle } from "@/server/inviteRedemption";
import { requireVillageMembership } from "@/server/rbac";

export async function POST(req: Request) {
  try {
    return await withActor(async ({ actor }) => {
      requireVillageMembership(actor);
      const body = await parseJson(req, onboardingCompleteSchema);

      const tribe = await prisma.tribe.findFirst({
        where: { id: body.tribeId, villageId: actor.villageId! },
        select: { id: true },
      });
      if (!tribe) return jsonError("Invalid tribe.", 400);

      const normalized = normalizeHandle(body.handle);

      // Handle uniqueness check (if they changed it)
      if (normalized !== (actor.user.handle ?? "")) {
        const taken = await prisma.user.findFirst({
          where: { handle: normalized },
          select: { id: true },
        });
        if (taken) return jsonError("Handle is already taken.", 409);
      }

      await prisma.$transaction(async (tx) => {
        await tx.user.update({
          where: { id: actor.user.id },
          data: {
            handle: normalized,
            name: body.displayName || null,
            bio: body.bio || null,
            tags: body.tags ?? [],
            image: body.image ?? null,
          },
        });

        // MVP: 0..1 tribe membership per user
        await tx.tribeMembership.upsert({
          where: { userId: actor.user.id },
          create: { userId: actor.user.id, tribeId: tribe.id },
          update: { tribeId: tribe.id },
        });

        await tx.auditLog.create({
          data: {
            villageId: actor.villageId!,
            actorId: actor.user.id,
            action: "ONBOARDING_COMPLETED",
            targetType: "User",
            targetId: actor.user.id,
            metadata: { tribeId: tribe.id },
          },
        });
      });

      return NextResponse.json({ ok: true });
    });
  } catch (err) {
    return handleApiError(err);
  }
}

