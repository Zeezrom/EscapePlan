import { NextResponse } from "next/server";

import { prisma } from "@/server/db";
import { withActor, parseJson, handleApiError, jsonError } from "@/server/api";
import { walletConnectSchema } from "@/server/validation";
import { requireVillageMembership } from "@/server/rbac";

export async function POST(req: Request) {
  try {
    return await withActor(async ({ actor }) => {
      requireVillageMembership(actor);
      const body = await parseJson(req, walletConnectSchema);

      const conn = await prisma.walletConnection.upsert({
        where: { userId: actor.user.id },
        update: { address: body.address, chainId: body.chainId ?? null },
        create: { userId: actor.user.id, address: body.address, chainId: body.chainId ?? null },
      });

      await prisma.auditLog.create({
        data: {
          villageId: actor.villageId!,
          actorId: actor.user.id,
          action: "WALLET_CONNECTED",
          targetType: "WalletConnection",
          targetId: conn.id,
          metadata: { address: conn.address, chainId: conn.chainId },
        },
      });

      return NextResponse.json({ wallet: conn });
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE() {
  try {
    return await withActor(async ({ actor }) => {
      requireVillageMembership(actor);

      const existing = await prisma.walletConnection.findUnique({
        where: { userId: actor.user.id },
      });
      if (!existing) return jsonError("No wallet connected.", 404);

      await prisma.walletConnection.delete({ where: { userId: actor.user.id } });

      await prisma.auditLog.create({
        data: {
          villageId: actor.villageId!,
          actorId: actor.user.id,
          action: "WALLET_DISCONNECTED",
          targetType: "WalletConnection",
          targetId: existing.id,
          metadata: { address: existing.address, chainId: existing.chainId },
        },
      });

      return NextResponse.json({ ok: true });
    });
  } catch (err) {
    return handleApiError(err);
  }
}

