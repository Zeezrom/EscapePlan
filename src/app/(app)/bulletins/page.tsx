import { getDemoSession } from "@/server/demoMode";
import { getDemoDataset } from "@/server/demoDataset";
import { DemoBulletinsClient } from "./demo-bulletins-client";

export default async function BulletinsPage() {
  const demo = await getDemoSession();
  const demoData = demo ? getDemoDataset() : null;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-slate-100">Bulletins</h1>

      {demoData ? (
        <DemoBulletinsClient baseBulletins={demoData.bulletins} />
      ) : (
        <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4 text-sm text-slate-300">
          TODO: list bulletins (pinned, priority, expiration). Creation restricted
          to Admins/Chiefs (village) and Tribe Leaders (tribe).
        </div>
      )}
    </div>
  );
}

