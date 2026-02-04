import Link from "next/link";

import { getDemoSession } from "@/server/demoMode";
import { getDemoDataset } from "@/server/demoDataset";
import { DemoGovernanceClient } from "./demo-governance-client";

export default async function GovernancePage() {
  const demo = await getDemoSession();
  const demoData = demo ? getDemoDataset() : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-100">Governance</h1>
        <Link
          href="/governance/new"
          className="ep-btn-primary rounded-xl px-3 py-2 text-sm font-semibold text-white"
        >
          New proposal
        </Link>
      </div>

      {demoData && demo ? (
        <DemoGovernanceClient baseProposals={demoData.proposals} handle={demo.handle} />
      ) : (
        <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4 text-sm text-slate-300">
          TODO: list open proposals (village + tribe scope) and show items needing
          votes.
        </div>
      )}
    </div>
  );
}

