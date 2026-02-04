import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { CompleteInviteClient } from "./complete-client";

export default async function RedeemInviteCompletePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="min-h-dvh bg-zinc-50 px-4 py-10">
      <div className="mx-auto max-w-md rounded-2xl border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Finishing setup</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Completing your invite redemption…
        </p>
        <div className="mt-6">
          <CompleteInviteClient />
        </div>
      </div>
    </div>
  );
}

