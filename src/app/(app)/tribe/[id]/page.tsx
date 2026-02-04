export default async function TribePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { getDemoSession } = await import("@/server/demoMode");
  const { getDemoDataset } = await import("@/server/demoDataset");
  const demo = await getDemoSession();
  const demoData = demo ? getDemoDataset() : null;
  const tribe = demoData?.tribes.find((t) => t.id === id) ?? null;
  const channels = demoData?.channels.filter((c) => c.tribeId === id) ?? [];
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">
          {tribe?.name ?? "Tribe"}
        </div>
        <div className="mt-1 text-sm text-slate-300">
          {tribe?.description ?? `Tribe ID: ${id}`}
        </div>
        {tribe ? (
          <div className="mt-2 text-xs text-slate-400">
            Leader: @{tribe.leaderHandle}
          </div>
        ) : null}
      </div>

      <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">Channels</div>
        <div className="mt-3 space-y-2">
          {channels.map((c) => (
            <a
              key={c.id}
              href={`/chat/${c.id}`}
              className="block rounded-xl border border-slate-700/60 bg-black/20 px-3 py-2 text-sm text-slate-100 hover:bg-black/30"
            >
              #{c.name}
              <div className="mt-1 text-xs text-slate-300">{c.blurb}</div>
            </a>
          ))}
          {!demoData ? (
            <div className="text-sm text-slate-300">
              TODO: tribe bulletins, channels list, members, leader, active proposals.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

