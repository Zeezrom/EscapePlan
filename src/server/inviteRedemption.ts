import type { InviteCode } from "@prisma/client";

export function normalizeHandle(handle: string) {
  return handle.trim().toLowerCase();
}

export function inviteUsabilityError(invite: Pick<InviteCode, "expiresAt" | "maxUses" | "usesCount" | "oneTime">) {
  const now = new Date();
  if (invite.expiresAt && invite.expiresAt < now) return "Invite expired.";
  if (invite.oneTime && invite.usesCount >= 1) return "Invite is out of uses.";
  if (invite.maxUses !== null && invite.usesCount >= invite.maxUses)
    return "Invite is out of uses.";
  return null;
}

