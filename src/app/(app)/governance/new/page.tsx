import { getDemoSession } from "@/server/demoMode";
import { DemoNewProposalClient } from "./demo-new-proposal-client";

export default async function NewProposalPage() {
  const demo = await getDemoSession();
  if (!demo) {
    return (
      <div className="space-y-4">
        <h1 className="text-lg font-semibold text-slate-100">Create proposal</h1>
        <div className="ep-panel rounded-2xl p-4 text-sm text-slate-300">
          TODO (DB): proposal creation form + validation + persistence.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <DemoNewProposalClient handle={demo.handle} />
    </div>
  );
}

