"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const PENDING_KEY = "escapeplan.pendingInvite";

export function CompleteInviteClient() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const raw = localStorage.getItem(PENDING_KEY);
      if (!raw) {
        setError("No pending invite found. Start again with your invite code.");
        return;
      }
      const pending = JSON.parse(raw) as { code?: string; handle?: string };
      if (!pending.code || !pending.handle) {
        setError("Invalid pending invite. Start again with your invite code.");
        return;
      }

      const res = await fetch("/api/invites/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: pending.code, handle: pending.handle }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Invite redemption failed.");
        return;
      }

      localStorage.removeItem(PENDING_KEY);
      router.push("/onboarding");
      router.refresh();
    })();
  }, [router]);

  return error ? (
    <div className="text-sm text-red-700">{error}</div>
  ) : (
    <div className="text-sm text-zinc-600">One moment…</div>
  );
}

