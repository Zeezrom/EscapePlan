import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getDemoSession } from "@/server/demoMode";
import { getActorContext } from "@/server/actorContext";

export type AppContext =
  | {
      kind: "demo";
      handle: string;
      displayName?: string | null;
      tribeId?: string | null;
      bio?: string | null;
      tags?: string[];
      isAdmin: boolean;
    }
  | {
      kind: "db";
      userId: string;
      isAdmin: boolean;
      villageId: string | null;
    };

export async function getAppContext(): Promise<AppContext> {
  const demo = await getDemoSession();
  if (demo) {
    return {
      kind: "demo",
      handle: demo.handle,
      displayName: demo.displayName ?? null,
      tribeId: demo.tribeId ?? null,
      bio: demo.bio ?? null,
      tags: demo.tags ?? [],
      isAdmin: demo.villageRole === "CHIEF_ADMIN",
    };
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("UNAUTHENTICATED");

  const actor = await getActorContext(session.user.id);
  return {
    kind: "db",
    userId: actor.user.id,
    isAdmin: actor.villageRole === "CHIEF_ADMIN",
    villageId: actor.villageId,
  };
}

