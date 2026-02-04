import { InviteFirstForm } from "./invite-first-form";

export default async function RedeemInvitePage() {
  return (
    <div className="ep-noise min-h-dvh bg-[#070A0F] px-4 py-10 text-slate-100">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.18),_transparent_45%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom,_rgba(234,88,12,0.08),_transparent_55%)]" />

      <div className="mx-auto max-w-md rounded-2xl border border-slate-800/70 bg-black/30 p-6 shadow-sm backdrop-blur">
        <h1 className="text-xl font-semibold">Redeem invite</h1>
        <p className="mt-1 text-sm text-slate-300">
          Enter your invite code first. We’ll ask for email only after your code is valid.
        </p>
        <div className="mt-6">
          <InviteFirstForm />
        </div>
      </div>
    </div>
  );
}

