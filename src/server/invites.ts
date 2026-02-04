import { randomBytes } from "crypto";

export function generateInviteCode() {
  // Human-friendly-ish, case-insensitive in UX (we store uppercase).
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  let out = "";
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return out;
}

