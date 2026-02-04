import { NextResponse } from "next/server";

import { prisma } from "@/server/db";
import { withActor, parseJson, handleApiError, jsonError } from "@/server/api";
import { postMessageSchema } from "@/server/validation";
import { requireVillageMembership } from "@/server/rbac";

async function requireChannelAccess(userId: string, villageId: string, channelId: string) {
  const channel = await prisma.channel.findUnique({
    where: { id: channelId },
    include: { dmThread: true },
  });
  if (!channel) throw new Error("CHANNEL_NOT_FOUND");
  if (channel.villageId !== villageId) throw new Error("FORBIDDEN");

  if (channel.type === "TRIBE") {
    const membership = await prisma.tribeMembership.findUnique({ where: { userId } });
    if (!membership || membership.tribeId !== channel.tribeId) throw new Error("FORBIDDEN");
  }

  if (channel.type === "DM") {
    const dm = channel.dmThread;
    if (!dm) throw new Error("FORBIDDEN");
    if (dm.userAId !== userId && dm.userBId !== userId) throw new Error("FORBIDDEN");
  }

  return channel;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ channelId: string }> },
) {
  try {
    return await withActor(async ({ actor }) => {
      requireVillageMembership(actor);
      const { channelId } = await params;

      await requireChannelAccess(actor.user.id, actor.villageId!, channelId);

      const messages = await prisma.message.findMany({
        where: { channelId },
        orderBy: { createdAt: "asc" },
        take: 50,
        select: { id: true, authorId: true, content: true, createdAt: true },
      });

      return NextResponse.json({ messages });
    });
  } catch (err) {
    if (err instanceof Error && err.message === "CHANNEL_NOT_FOUND") {
      return jsonError("Channel not found.", 404);
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return jsonError("Forbidden.", 403);
    }
    return handleApiError(err);
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ channelId: string }> },
) {
  try {
    return await withActor(async ({ actor }) => {
      requireVillageMembership(actor);
      const { channelId } = await params;
      const body = await parseJson(req, postMessageSchema);

      await requireChannelAccess(actor.user.id, actor.villageId!, channelId);

      const message = await prisma.message.create({
        data: {
          villageId: actor.villageId!,
          channelId,
          authorId: actor.user.id,
          content: body.content,
        },
        select: { id: true, authorId: true, content: true, createdAt: true },
      });

      return NextResponse.json({ message });
    });
  } catch (err) {
    if (err instanceof Error && err.message === "CHANNEL_NOT_FOUND") {
      return jsonError("Channel not found.", 404);
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return jsonError("Forbidden.", 403);
    }
    return handleApiError(err);
  }
}

