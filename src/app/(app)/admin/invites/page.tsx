import { InvitesClient } from "./invites-client";

export default async function AdminInvitesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Invites (Admin)</h1>
      <div className="rounded-2xl border bg-white p-4 text-sm text-zinc-600">
        Generate invite codes for your village. Invite-only access is enforced.
      </div>

      <div className="rounded-2xl border bg-white p-4">
        <InvitesClient />
      </div>
    </div>
  );
}

