import { NextResponse } from "next/server";

import { prisma } from "@/server/db";
import { inviteUsabilityError } from "@/server/inviteRedemption";
import { invitePreviewSchema } from "@/server/validation";

export async function POST(req: Request) {
  try {
    const body = invitePreviewSchema.parse(await req.json());
    const code = body.code.trim().toUpperCase();
    const invite = await prisma.inviteCode.findUnique({
      where: { code },
      include: {
        village: { select: { id: true, name: true, slug: true } },
        tribe: { select: { id: true, name: true } },
      },
    });

    if (!invite) {
      return NextResponse.json({ error: "Invalid invite code." }, { status: 404 });
    }

    const usability = inviteUsabilityError(invite);
    if (usability) return NextResponse.json({ error: usability }, { status: 400 });

    const remainingUses =
      invite.maxUses === null ? null : Math.max(invite.maxUses - invite.usesCount, 0);

    return NextResponse.json({
      invite: {
        village: invite.village,
        tribe: invite.tribe,
        assignVillageRole: invite.assignVillageRole,
        expiresAt: invite.expiresAt,
        remainingUses,
      },
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production" && err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
}

