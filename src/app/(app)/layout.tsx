import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { MobileNav } from "@/components/MobileNav";
import { AppHeader } from "@/components/AppHeader";
import { prisma } from "@/server/db";
import { getDemoSession } from "@/server/demoMode";
import { getDemoDataset } from "@/server/demoDataset";
import { getTribeThemeVars } from "@/server/tribeStyle";

function rgba(rgb: string, a: number) {
  const [r, g, b] = rgb
    .trim()
    .split(/\s+/)
    .map((v) => Number.parseInt(v, 10));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const demo = await getDemoSession();
  if (demo) {
    const data = getDemoDataset();
    const tribeName =
      demo.tribeId ? data.tribes.find((t) => t.id === demo.tribeId)?.name : null;
    const derivedStyleKey =
      demo.tribeStyleKey ??
      (demo.tribeId
        ? data.tribes.find((t) => t.id === demo.tribeId)?.styleKey
        : null) ??
      "steel_blue";
    const theme = getTribeThemeVars(derivedStyleKey);
    return (
      <div
        className="ep-shell ep-noise min-h-dvh text-slate-100"
        style={{
          // @ts-expect-error CSS custom properties
          "--ep-accent": theme.accent,
          "--ep-accent-strong": theme.accentStrong,
          "--ep-accent-text": theme.accentText,
          "--ep-accent-rgb": theme.accentRgb,
          "--ep-ember-rgb": theme.emberRgb,
          "--ep-border": rgba(theme.accentRgb, 0.62),
          "--ep-border-strong": rgba(theme.accentRgb, 0.82),
          "--ep-glow": rgba(theme.accentRgb, 0.22),
          "--ep-glow-top": rgba(theme.accentRgb, 0.18),
          "--ep-glow-bottom": rgba(theme.emberRgb, 0.08),
        }}
      >
        <AppHeader
          isDemo
          handle={demo.handle}
          displayName={demo.displayName ?? null}
          tribeName={tribeName ?? null}
          avatarSrc={null}
        />

        <main className="mx-auto max-w-md px-4 pb-20 pt-4">{children}</main>
        <MobileNav />
      </div>
    );
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/redeem-invite");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/redeem-invite");
  if (!user.villageId) redirect("/redeem-invite");
  const membership = await prisma.tribeMembership.findUnique({
    where: { userId: user.id },
  });
  const tribe = membership?.tribeId
    ? await prisma.tribe.findUnique({
        where: { id: membership.tribeId },
        select: { name: true },
      })
    : null;
  const theme = getTribeThemeVars("steel_blue"); // TODO(DB): store tribe style on Tribe and compute from membership.

  return (
    <div
      className="ep-shell ep-noise min-h-dvh text-slate-100"
      style={{
        // @ts-expect-error CSS custom properties
        "--ep-accent": theme.accent,
        "--ep-accent-strong": theme.accentStrong,
        "--ep-accent-text": theme.accentText,
        "--ep-accent-rgb": theme.accentRgb,
        "--ep-ember-rgb": theme.emberRgb,
        "--ep-border": rgba(theme.accentRgb, 0.62),
        "--ep-border-strong": rgba(theme.accentRgb, 0.82),
        "--ep-glow": rgba(theme.accentRgb, 0.22),
        "--ep-glow-top": rgba(theme.accentRgb, 0.18),
        "--ep-glow-bottom": rgba(theme.emberRgb, 0.08),
      }}
    >
      <AppHeader
        handle={user.handle ?? "new_member"}
        displayName={user.name ?? null}
        tribeName={tribe?.name ?? null}
        avatarSrc={user.image ?? null}
      />

      <main className="mx-auto max-w-md px-4 pb-20 pt-4">{children}</main>
      <MobileNav />
    </div>
  );
}

