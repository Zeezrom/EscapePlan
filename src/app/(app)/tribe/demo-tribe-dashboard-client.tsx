"use client";

import Link from "next/link";
import { useMemo } from "react";

import type { DemoBulletin, DemoProposal } from "@/server/demoDataset";
import { useLocalStorageJson } from "@/lib/useLocalStorage";
import { getDemoDataset } from "@/server/demoDataset";

const PROPOSALS_KEY = "ep_demo_admin:proposals";
const VOTES_KEY = "ep_demo_votes";
const BULLETINS_KEY = "ep_demo_admin:bulletins";

type VoteChoice = "YES" | "NO" | "ABSTAIN";
type VoteMap = Record<string, Record<string, VoteChoice>>; // proposalId -> handle -> choice

function isClosed(closeAt: string) {
  return new Date(closeAt).getTime() <= Date.now();
}

function tally(votes: Record<string, VoteChoice> | undefined) {
  const out = { YES: 0, NO: 0, ABSTAIN: 0, total: 0 };
  if (!votes) return out;
  for (const c of Object.values(votes)) {
    if (c === "YES") out.YES += 1;
    else if (c === "NO") out.NO += 1;
    else out.ABSTAIN += 1;
    out.total += 1;
  }
  return out;
}

export function DemoTribeDashboardClient(props: { tribeId: string; handle: string }) {
  const demoData = useMemo(() => getDemoDataset(), []);

  const extraProposals = useLocalStorageJson<DemoProposal[]>(PROPOSALS_KEY, []);
  const votes = useLocalStorageJson<VoteMap>(VOTES_KEY, {});
  const extraBulletins = useLocalStorageJson<DemoBulletin[]>(BULLETINS_KEY, []);

  const proposals = useMemo(() => {
    const base = demoData.proposals;
    const all = [...extraProposals, ...base];
    return all
      .filter((p) => p.scope === "TRIBE_MEMBERS")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [demoData.proposals, extraProposals]);

  const openProposals = useMemo(
    () => proposals.filter((p) => !isClosed(p.closeAt) && p.status === "OPEN").slice(0, 5),
    [proposals],
  );

  const bulletins = useMemo(() => {
    // Demo bulletins are village-wide today; we show the latest few as "news you should see".
    // Phase 2: tribe-scoped bulletins in demo mode.
    const base = demoData.bulletins;
    const all = [...extraBulletins, ...base];
    return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [demoData.bulletins, extraBulletins]);

  return (
    <section className="grid grid-cols-2 gap-3">
      <div className="ep-panel rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-100">News</div>
          <Link className="ep-link text-sm" href="/bulletins">
            View
          </Link>
        </div>
        <div className="mt-3 space-y-2">
          {bulletins.slice(0, 3).map((b) => (
            <div key={b.id} className="text-sm text-slate-300">
              {b.title}
              <div className="mt-0.5 text-xs text-slate-500">
                {new Date(b.createdAt).toLocaleString()}
              </div>
            </div>
          ))}
          {bulletins.length === 0 ? (
            <div className="text-sm text-slate-500">No bulletins yet.</div>
          ) : null}
        </div>
      </div>

      <div className="ep-panel rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-100">Votes</div>
          <Link className="ep-link text-sm" href="/governance">
            View
          </Link>
        </div>

        <div className="mt-3 space-y-2">
          {openProposals.length ? (
            openProposals.map((p) => {
              const t = tally(votes[p.id]);
              const mine = votes[p.id]?.[props.handle] ?? null;
              return (
                <Link
                  key={p.id}
                  href={`/proposal/${p.id}`}
                  className="block rounded-xl border border-[color:var(--ep-border)] bg-black/20 px-3 py-2 hover:bg-black/30"
                >
                  <div className="text-sm font-semibold text-slate-100 line-clamp-1">
                    {p.title}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    Yes {t.YES} · No {t.NO} · Abst {t.ABSTAIN}
                    {mine ? ` · You: ${mine}` : ""}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Closes {new Date(p.closeAt).toLocaleString()}
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="text-sm text-slate-500">No open tribe votes.</div>
          )}
        </div>

        <div className="mt-3 text-xs text-slate-500">
          Note: demo proposals are tribe-scoped when scope is{" "}
          <span className="font-mono">TRIBE_MEMBERS</span>.
        </div>
      </div>
    </section>
  );
}

