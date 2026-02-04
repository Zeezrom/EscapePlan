"use client";

import { useEffect, useState } from "react";

type Invite = {
  id: string;
  code: string;
  maxUses: number | null;
  usesCount: number;
  expiresAt: string | null;
  oneTime: boolean;
  assignVillageRole: string;
  tribeId: string | null;
  createdAt: string;
  redemptions?: { id: string; redeemedAt: string; redeemedById: string }[];
};

export function InvitesClient() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/invites", { method: "GET" });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Failed to load invites.");
      setStatus("error");
      return;
    }
    const data = (await res.json()) as { invites: Invite[] };
    setInvites(data.invites);
    setStatus("idle");
  }

  async function createQuickInvite() {
    setStatus("loading");
    setError(null);
    const res = await fetch("/api/invites", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ maxUses: 10 }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Failed to create invite.");
      setStatus("error");
      return;
    }
    await load();
  }

  useEffect(() => {
    void (async () => {
      try {
        await load();
      } catch {
        setError("Failed to load invites.");
        setStatus("error");
      }
    })();
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">Invite codes</div>
        <button
          onClick={createQuickInvite}
          disabled={status === "loading"}
          className="rounded-xl bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
        >
          New invite
        </button>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <div className="space-y-2">
        {invites.length === 0 ? (
          <div className="text-sm text-zinc-600">
            {status === "loading" ? "Loading…" : "No invites yet."}
          </div>
        ) : (
          invites.map((inv) => (
            <div
              key={inv.id}
              className="flex items-start justify-between gap-3 rounded-xl border p-3"
            >
              <div>
                <div className="text-sm font-semibold">{inv.code}</div>
                <div className="mt-1 text-xs text-zinc-600">
                  Uses: {inv.usesCount}/{inv.maxUses ?? "∞"}{" "}
                  {inv.expiresAt ? `· Expires ${new Date(inv.expiresAt).toLocaleDateString()}` : ""}
                </div>
              </div>
              <button
                onClick={async () => navigator.clipboard.writeText(inv.code)}
                className="rounded-lg border px-2 py-1 text-xs hover:bg-zinc-50"
              >
                Copy
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

