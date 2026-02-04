import { NextResponse } from "next/server";

import { isDemoModeEnabled, DEMO_COOKIE, type DemoSession } from "@/server/demoMode";
import { redeemInviteSchema } from "@/server/validation";
import { normalizeHandle } from "@/server/inviteRedemption";

export async function POST(req: Request) {
  if (!isDemoModeEnabled()) {
    return NextResponse.json({ error: "Demo mode disabled." }, { status: 403 });
  }

  try {
    const body = redeemInviteSchema.parse(await req.json());
    const code = body.code.trim().toUpperCase();
    if (code !== "DEMO-INVITE") {
      return NextResponse.json({ error: "Invalid invite code." }, { status: 404 });
    }

    const session: DemoSession = {
      handle: normalizeHandle(body.handle),
      villageName: "Demo Village",
      villageSlug: "demo-village",
      villageRole: "CHIEF_ADMIN",
    };

    const res = NextResponse.json({ ok: true });
    // Dev-only cookie; not signed; do not enable in production.
    res.cookies.set(DEMO_COOKIE, JSON.stringify(session), {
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

