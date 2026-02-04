import { NextResponse } from "next/server";
import { ZodError, type ZodSchema } from "zod";

import { requireSession } from "@/server/auth";
import type { ActorContext } from "@/server/rbac";
import { getActorContext } from "@/server/actorContext";

export type ApiContext = {
  actor: ActorContext;
  requestId: string;
};

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function withActor(fn: (ctx: ApiContext) => Promise<Response>) {
  const session = await requireSession();
  const actor = await getActorContext(session.user.id);
  const requestId = crypto.randomUUID();
  return fn({ actor, requestId });
}

export async function parseJson<T>(req: Request, schema: ZodSchema<T>) {
  const raw = await req.json();
  return schema.parse(raw);
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    return jsonError("Validation error.", 422);
  }
  if (err instanceof Error) {
    if (err.message === "UNAUTHENTICATED") return jsonError("Not signed in.", 401);
    if (err.message === "NO_VILLAGE") return jsonError("No village membership.", 403);
  }
  return jsonError("Bad request.", 400);
}

