import { cookies } from "next/headers";

export const DEMO_COOKIE = "ep_demo";

export type DemoSession = {
  handle: string;
  villageName: string;
  villageSlug: string;
  villageRole: "CHIEF_ADMIN" | "MEMBER";
  tribeId?: string;
  tribeStyleKey?: import("./tribeStyle").TribeStyleKey;
  displayName?: string;
  bio?: string;
  tags?: string[];
};

export function isDemoModeEnabled() {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_DEMO_MODE === "1"
  );
}

export async function getDemoSession(): Promise<DemoSession | null> {
  if (!isDemoModeEnabled()) return null;
  const raw = (await cookies()).get(DEMO_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<DemoSession> & Record<string, unknown>;
    if (!parsed?.handle) return null;
    const rawRole = parsed.villageRole;
    const normalizedRole =
      rawRole === "ADMIN"
        ? "CHIEF_ADMIN"
        : rawRole === "CHIEF"
          ? "CHIEF_ADMIN"
          : rawRole === undefined
            ? "CHIEF_ADMIN" // backward compat: older demo cookies default to admin
            : rawRole;

    if (normalizedRole !== "CHIEF_ADMIN" && normalizedRole !== "MEMBER") return null;

    return {
      ...(parsed as DemoSession),
      villageRole: normalizedRole,
    };
  } catch {
    return null;
  }
}

export async function isDemoAdmin() {
  const s = await getDemoSession();
  return Boolean(s && s.villageRole === "CHIEF_ADMIN");
}

