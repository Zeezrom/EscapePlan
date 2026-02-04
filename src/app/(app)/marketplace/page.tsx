import Link from "next/link";

import { getDemoSession } from "@/server/demoMode";
import { getDemoDataset } from "@/server/demoDataset";

export default async function MarketplacePage() {
  const demo = await getDemoSession();
  const demoData = demo ? getDemoDataset() : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-100">Marketplace</h1>
        <Link
          href="/marketplace/new"
          className="ep-btn-primary rounded-xl px-3 py-2 text-sm font-semibold text-white"
        >
          New listing
        </Link>
      </div>

      {demoData ? (
        <div className="space-y-2">
          {demoData.listings.map((l) => (
            <Link
              key={l.id}
              href={`/listing/${l.id}`}
              className="block rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4 hover:bg-slate-950/60"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-slate-100">
                    {l.title}
                  </div>
                  <div className="mt-1 text-sm text-slate-300 line-clamp-2">
                    {l.description}
                  </div>
                </div>
                <div className="shrink-0 rounded-full border border-slate-700/60 bg-black/20 px-2 py-1 text-xs text-slate-200">
                  {l.tradeType}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
                <span className="rounded-full bg-black/20 px-2 py-1 border border-slate-700/60">
                  {l.category}
                </span>
                <span className="rounded-full bg-black/20 px-2 py-1 border border-slate-700/60">
                  {l.condition}
                </span>
                {l.locationText ? (
                  <span className="rounded-full bg-black/20 px-2 py-1 border border-slate-700/60">
                    {l.locationText}
                  </span>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4 text-sm text-slate-300">
          TODO: listing feed, filters, and highlights (no precise location).
        </div>
      )}
    </div>
  );
}

