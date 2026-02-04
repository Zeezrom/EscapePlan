import { NextResponse } from "next/server";

import {
  DEMO_COOKIE,
  getDemoSession,
  isDemoModeEnabled,
  type DemoSession,
} from "@/server/demoMode";
import { onboardingCompleteSchema } from "@/server/validation";
import { normalizeHandle } from "@/server/inviteRedemption";

export async function POST(req: Request) {
  if (!isDemoModeEnabled()) {
    return NextResponse.json({ error: "Demo mode disabled." }, { status: 403 });
  }

  const current = await getDemoSession();
  if (!current) {
    return NextResponse.json({ error: "No demo session." }, { status: 401 });
  }

  try {
    const body = onboardingCompleteSchema.parse(await req.json());
    const next: DemoSession = {
      ...current,
      handle: normalizeHandle(body.handle),
      // keep admin role for DEMO-INVITE sessions for now
      villageRole: current.villageRole,
      // Add tribe choice into cookie (small data)
      tribeId: body.tribeId,
      tribeStyleKey: body.tribeStyleKey ?? current.tribeStyleKey,
      displayName: body.displayName || "",
      bio: body.bio || "",
      tags: body.tags ?? [],
    };

    const res = NextResponse.json({ ok: true });
    res.cookies.set(DEMO_COOKIE, JSON.stringify(next), {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    if (process.env.NODE_ENV !== "production" && err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
}

