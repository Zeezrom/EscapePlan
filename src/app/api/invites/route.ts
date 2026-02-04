import { NextResponse } from "next/server";
import { VillageRole } from "@prisma/client";

import { prisma } from "@/server/db";
import { withActor, parseJson, handleApiError, jsonError } from "@/server/api";
import { createInviteSchema } from "@/server/validation";
import { generateInviteCode } from "@/server/invites";
import { isAdmin, requireVillageMembership } from "@/server/rbac";

export async function GET() {
  try {
    return await withActor(async ({ actor }) => {
      requireVillageMembership(actor);

      if (!isAdmin(actor)) return jsonError("Forbidden.", 403);

      const invites = await prisma.inviteCode.findMany({
        where: { villageId: actor.villageId! },
        orderBy: { createdAt: "desc" },
        include: {
          redemptions: { select: { id: true, redeemedAt: true, redeemedById: true } },
        },
        take: 50,
      });

      return NextResponse.json({ invites });
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    return await withActor(async ({ actor }) => {
      requireVillageMembership(actor);
      if (!isAdmin(actor)) return jsonError("Forbidden.", 403);

      const body = await parseJson(req, createInviteSchema);

      const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
      const assignVillageRole = (body.assignVillageRole ?? "MEMBER") as VillageRole;

      const tribeId: string | null = body.tribeId ?? null;
      if (tribeId) {
        const tribe = await prisma.tribe.findFirst({
          where: { id: tribeId, villageId: actor.villageId! },
          select: { id: true },
        });
        if (!tribe) return jsonError("Invalid tribe.", 400);
      }

      const oneTime = body.oneTime ?? false;
      const maxUses = oneTime ? 1 : body.maxUses ?? 10;

      // Ensure code uniqueness with a few retries.
      let code = "";
      for (let i = 0; i < 5; i++) {
        const candidate = generateInviteCode();
        const exists = await prisma.inviteCode.findUnique({ where: { code: candidate } });
        if (!exists) {
          code = candidate;
          break;
        }
      }
      if (!code) return jsonError("Could not generate invite code.", 500);

      const invite = await prisma.inviteCode.create({
        data: {
          villageId: actor.villageId!,
          tribeId,
          createdById: actor.user.id,
          code,
          maxUses,
          expiresAt,
          oneTime,
          assignVillageRole,
          assignTribe: body.assignTribe ?? Boolean(tribeId),
        },
      });

      await prisma.auditLog.create({
        data: {
          villageId: actor.villageId!,
          actorId: actor.user.id,
          action: "INVITE_CREATED",
          targetType: "InviteCode",
          targetId: invite.id,
          metadata: {
            code: invite.code,
            maxUses: invite.maxUses,
            expiresAt: invite.expiresAt,
            tribeId: invite.tribeId,
            assignVillageRole: invite.assignVillageRole,
          },
        },
      });

      return NextResponse.json({ invite });
    });
  } catch (err) {
    return handleApiError(err);
  }
}

