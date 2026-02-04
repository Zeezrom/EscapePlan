import { prisma } from "@/server/db";
import type { ActorContext } from "@/server/rbac";

export async function getActorContext(userId: string): Promise<ActorContext> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("USER_NOT_FOUND");

  const [villageMembership, tribeMembership] = await Promise.all([
    user.villageId
      ? prisma.villageMembership.findUnique({ where: { userId: user.id } })
      : Promise.resolve(null),
    prisma.tribeMembership.findUnique({ where: { userId: user.id } }),
  ]);

  return {
    user,
    villageRole: villageMembership?.role ?? null,
    tribeRole: tribeMembership?.role ?? null,
    tribeId: tribeMembership?.tribeId ?? null,
    villageId: user.villageId ?? null,
  };
}

