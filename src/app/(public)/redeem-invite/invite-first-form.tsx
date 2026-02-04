"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type Preview = {
  invite: {
    village: { id: string; name: string; slug: string };
    tribe: { id: string; name: string } | null;
    assignVillageRole: string;
    expiresAt: string | null;
    remainingUses: number | null;
  };
};

const PENDING_KEY = "escapeplan.pendingInvite";

export function InviteFirstForm() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();

  const [code, setCode] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");

  const [preview, setPreview] = useState<Preview | null>(null);
  const [step, setStep] = useState<"code" | "email">("code");
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "sent">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);
  const [demoEligible, setDemoEligible] = useState(false);

  const isSignedIn = useMemo(
    () => sessionStatus === "authenticated" && Boolean(session?.user?.id),
    [session?.user?.id, sessionStatus],
  );

  async function previewCode(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    setDemoEligible(false);

    const res = await fetch("/api/invites/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code }),
    });

    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Invalid invite code.");
      // If DB-backed preview isn't available (common behind corp firewall), allow dev-only demo bypass.
      const normalizedCode = code.trim().toUpperCase();
      if (process.env.NEXT_PUBLIC_DEMO_MODE === "1" && normalizedCode === "DEMO-INVITE") {
        setDemoEligible(true);
      }
      setStatus("error");
      return;
    }

    const data = (await res.json()) as Preview;
    setPreview(data);
    setStep("email");
    setStatus("idle");
  }

  async function enterDemo() {
    setStatus("loading");
    setError(null);
    const res = await fetch("/api/demo/enter", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, handle }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Could not enter demo mode.");
      setStatus("error");
      return;
    }
    router.push("/onboarding");
    router.refresh();
  }

  async function redeemNow() {
    setStatus("loading");
    setError(null);
    const res = await fetch("/api/invites/redeem", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code, handle }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Invite redemption failed.");
      setStatus("error");
      return;
    }
    router.push("/onboarding");
    router.refresh();
  }

  async function sendMagicLink(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);

    // Save pending invite locally so we can redeem after the user clicks the magic link.
    localStorage.setItem(PENDING_KEY, JSON.stringify({ code, handle }));

    const res = await signIn("email", {
      email,
      redirect: false,
      callbackUrl: "/redeem-invite/complete",
    });

    if (res?.error) {
      setError("Couldn’t send link. Check email config and try again.");
      setStatus("error");
      return;
    }

    setStatus("sent");
  }

  useEffect(() => {
    // If user returns signed-in, nudge them to complete redemption.
    if (isSignedIn) {
      const pending = localStorage.getItem(PENDING_KEY);
      if (pending) {
        router.push("/redeem-invite/complete");
      }
    }
  }, [isSignedIn, router]);

  return (
    <div className="space-y-4">
      <form className="space-y-3" onSubmit={previewCode}>
        <label className="block">
          <div className="mb-1 text-sm font-medium">Invite code</div>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
            placeholder="e.g. DEMO-INVITE"
            disabled={status === "loading" || step !== "code"}
          />
        </label>

        <label className="block">
          <div className="mb-1 text-sm font-medium">Choose a handle</div>
          <input
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
            placeholder="e.g. matt"
            disabled={status === "loading" || step !== "code"}
          />
          <div className="mt-1 text-xs text-slate-600">
            Handles can use letters/numbers/underscore only (no spaces).
          </div>
        </label>

        {step === "code" ? (
          <button
            type="submit"
            disabled={status === "loading"}
            className="ep-btn-primary w-full rounded-xl px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {status === "loading" ? "Checking…" : "Continue"}
          </button>
        ) : null}
      </form>

      {preview ? (
        <div className="rounded-xl border border-slate-800/70 bg-black/20 p-3 text-sm">
          <div className="font-semibold text-slate-100">{preview.invite.village.name}</div>
          <div className="mt-1 text-xs text-slate-300">
            {preview.invite.tribe ? `Tribe: ${preview.invite.tribe.name} · ` : ""}
            Role: {preview.invite.assignVillageRole}
            {preview.invite.remainingUses !== null
              ? ` · Remaining uses: ${preview.invite.remainingUses}`
              : ""}
          </div>
        </div>
      ) : null}

      {step === "email" ? (
        isSignedIn ? (
          <button
            onClick={() => void redeemNow()}
            disabled={status === "loading"}
            className="ep-btn-primary w-full rounded-xl px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {status === "loading" ? "Joining…" : "Join village"}
          </button>
        ) : (
          <form className="space-y-3" onSubmit={sendMagicLink}>
            <label className="block">
              <div className="mb-1 text-sm font-medium">Email</div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="you@domain.com"
              />
              <div className="mt-1 text-xs text-slate-600">
                We’ll email you a sign-in link, then complete the invite redemption.
              </div>
            </label>

            <button
              type="submit"
              disabled={status === "loading"}
              className="ep-btn-primary w-full rounded-xl px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {status === "loading" ? "Sending…" : "Send sign-in link"}
            </button>

            {status === "sent" ? (
              <p className="text-sm text-emerald-700">
                Check your email for the sign-in link.
              </p>
            ) : null}
          </form>
        )
      ) : null}

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {demoEligible ? (
        <button
          onClick={() => void enterDemo()}
          disabled={status === "loading"}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-60"
        >
          Enter Demo Mode (no DB)
        </button>
      ) : null}
    </div>
  );
}

