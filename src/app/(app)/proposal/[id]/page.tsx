export default async function ProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { getDemoSession } = await import("@/server/demoMode");
  const { getDemoDataset } = await import("@/server/demoDataset");
  const { DemoProposalClient } = await import("./demo-proposal-client");
  const demo = await getDemoSession();
  const demoData = demo ? getDemoDataset() : null;
  const proposal = demoData?.proposals.find((p) => p.id === id) ?? null;
  return (
    <div className="space-y-4">
      {demo ? (
        <DemoProposalClient id={id} baseProposal={proposal} handle={demo.handle} />
      ) : (
        <div className="ep-panel rounded-2xl p-4 text-sm text-slate-300">
          TODO (DB): proposal details + voting + tallies + expiry.
        </div>
      )}
    </div>
  );
}

