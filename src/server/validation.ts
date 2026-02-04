import { z } from "zod";
import { TRIBE_STYLE_KEYS } from "@/server/tribeStyle";

export const redeemInviteSchema = z.object({
  code: z.string().trim().min(3).max(64),
  handle: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .regex(/^[a-z0-9_]+$/i, "Handle must be alphanumeric/underscore only."),
});

export const invitePreviewSchema = z.object({
  code: z.string().trim().min(3).max(64),
});

export const createInviteSchema = z.object({
  maxUses: z.number().int().min(1).max(10_000).nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  oneTime: z.boolean().optional(),
  tribeId: z.string().trim().min(3).max(64).nullable().optional(),
  assignTribe: z.boolean().optional(),
  assignVillageRole: z.enum(["MEMBER", "MODERATOR", "CHIEF_ADMIN"]).optional(),
});

export const postMessageSchema = z.object({
  content: z.string().trim().min(1).max(2000),
});

export const walletConnectSchema = z.object({
  address: z.string().trim().min(10).max(128),
  chainId: z.number().int().min(1).max(1_000_000).nullable().optional(),
});

export const onboardingCompleteSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .regex(/^[a-z0-9_]+$/i, "Handle must be alphanumeric/underscore only."),
  displayName: z.string().trim().max(50).optional().default(""),
  bio: z.string().trim().max(280).optional().default(""),
  tags: z.array(z.string().trim().min(1).max(24)).max(12).optional().default([]),
  tribeId: z.string().trim().min(3).max(64),
  tribeStyleKey: z.enum(TRIBE_STYLE_KEYS).nullable().optional(),
  image: z.string().trim().max(600_000).nullable().optional(),
});

