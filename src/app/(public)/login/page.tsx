"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">(
    "idle",
  );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    const res = await signIn("email", {
      email,
      redirect: false,
      callbackUrl: "/village",
    });
    if (res?.error) setStatus("error");
    else setStatus("sent");
  }

  return (
    <div className="ep-noise min-h-dvh bg-[#070A0F] px-4 py-10 text-slate-100">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.18),_transparent_45%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom,_rgba(234,88,12,0.08),_transparent_55%)]" />

      <div className="mx-auto max-w-md rounded-2xl border border-slate-800/70 bg-black/30 p-6 shadow-sm backdrop-blur">
        <h1 className="text-xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-slate-300">
          Invite-only. Use your email to receive a magic link.
        </p>

        <form className="mt-6 space-y-3" onSubmit={onSubmit}>
          <label className="block">
            <div className="mb-1 text-sm font-medium">Email</div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
              placeholder="you@domain.com"
            />
          </label>

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {status === "loading" ? "Sending…" : "Send magic link"}
          </button>

          {status === "sent" ? (
            <p className="text-sm text-emerald-700">
              Check your email for the sign-in link.
            </p>
          ) : null}
          {status === "error" ? (
            <p className="text-sm text-red-700">
              Couldn’t send link. Check email config and try again.
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
}

