import { VillageRole, TribeRole, type User } from "@prisma/client";

export type ActorContext = {
  user: User;
  villageRole: VillageRole | null;
  tribeRole: TribeRole | null;
  tribeId: string | null;
  villageId: string | null;
};

export function hasVillageRole(
  actor: ActorContext,
  allowed: VillageRole[],
): boolean {
  if (!actor.villageId) return false;
  if (!actor.villageRole) return false;
  return allowed.includes(actor.villageRole);
}

export function isModeratorOrAbove(actor: ActorContext) {
  return hasVillageRole(actor, [VillageRole.MODERATOR, VillageRole.CHIEF_ADMIN]);
}

export function isAdmin(actor: ActorContext) {
  return hasVillageRole(actor, [VillageRole.CHIEF_ADMIN]);
}

export function isTribeLeader(actor: ActorContext) {
  return actor.tribeRole === TribeRole.LEADER;
}

export function requireVillageMembership(actor: ActorContext) {
  if (!actor.villageId) throw new Error("NO_VILLAGE");
}

