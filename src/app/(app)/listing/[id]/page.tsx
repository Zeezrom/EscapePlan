export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { getDemoSession } = await import("@/server/demoMode");
  const { getDemoDataset } = await import("@/server/demoDataset");
  const demo = await getDemoSession();
  const demoData = demo ? getDemoDataset() : null;
  const listing = demoData?.listings.find((l) => l.id === id) ?? null;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">
          {listing?.title ?? "Listing"}
        </div>
        <div className="mt-1 text-sm text-slate-300">
          {listing?.category ?? "Category"} · {listing?.tradeType ?? "TRADE"} ·{" "}
          {listing?.condition ?? "CONDITION"}
        </div>
        <div className="mt-2 text-xs text-slate-400">
          {listing?.locationText ? `Approx location: ${listing.locationText}` : `ID: ${id}`}
        </div>
      </div>

      {listing ? (
        <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
          <div className="text-sm font-semibold text-slate-100">Details</div>
          <div className="mt-2 text-sm text-slate-300 whitespace-pre-wrap">
            {listing.description}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              disabled
              className="rounded-xl bg-blue-600/50 px-3 py-2 text-sm font-semibold text-white opacity-60"
            >
              Make offer (Demo)
            </button>
            <button
              disabled
              className="rounded-xl border border-slate-700/60 bg-black/20 px-3 py-2 text-sm font-semibold text-slate-100 opacity-60"
            >
              Report (Demo)
            </button>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Demo-only: offers/transactions are not persisted without DB.
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4 text-sm text-slate-300">
          TODO: listing detail, photos, offer thread, accept offer → transaction.
        </div>
      )}
    </div>
  );
}

