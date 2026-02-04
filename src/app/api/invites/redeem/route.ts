import { NextResponse } from "next/server";

import { prisma } from "@/server/db";
import { requireSession } from "@/server/auth";
import { redeemInviteSchema } from "@/server/validation";
import { inviteUsabilityError, normalizeHandle } from "@/server/inviteRedemption";
import { ZodError } from "zod";

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const body = redeemInviteSchema.parse(await req.json());
    const code = body.code.trim().toUpperCase();

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, villageId: true, handle: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    if (user.villageId) {
      return NextResponse.json(
        { error: "You’re already in a village." },
        { status: 400 },
      );
    }

    const invite = await prisma.inviteCode.findUnique({
      where: { code },
    });
    if (!invite) {
      return NextResponse.json({ error: "Invalid invite code." }, { status: 404 });
    }
    const usability = inviteUsabilityError(invite);
    if (usability) return NextResponse.json({ error: usability }, { status: 400 });

    // Ensure handle uniqueness (case-insensitive-ish by normalizing to lower for MVP)
    const normalizedHandle = normalizeHandle(body.handle);
    const handleTaken = await prisma.user.findFirst({
      where: { handle: normalizedHandle },
      select: { id: true },
    });
    if (handleTaken) {
      return NextResponse.json({ error: "Handle is already taken." }, { status: 409 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.inviteCode.update({
        where: { id: invite.id },
        data: { usesCount: { increment: 1 } },
      });

      await tx.inviteRedemption.create({
        data: {
          inviteId: invite.id,
          redeemedById: user.id,
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: {
          villageId: invite.villageId,
          handle: normalizedHandle,
        },
      });

      await tx.villageMembership.upsert({
        where: { userId: user.id },
        create: {
          userId: user.id,
          villageId: invite.villageId,
          role: invite.assignVillageRole,
        },
        update: {
          villageId: invite.villageId,
          role: invite.assignVillageRole,
        },
      });

      if (invite.assignTribe && invite.tribeId) {
        await tx.tribeMembership.create({
          data: { userId: user.id, tribeId: invite.tribeId },
        });
      }

      await tx.auditLog.create({
        data: {
          villageId: invite.villageId,
          actorId: user.id,
          action: "INVITE_REDEEMED",
          targetType: "InviteCode",
          targetId: invite.id,
          metadata: { code: invite.code, assignTribe: invite.assignTribe, tribeId: invite.tribeId },
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Not signed in." }, { status: 401 });
    }
    if (err instanceof ZodError) {
      const first = err.issues[0];
      return NextResponse.json(
        { error: first?.message ?? "Validation error." },
        { status: 422 },
      );
    }
    if (process.env.NODE_ENV !== "production" && err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
}

