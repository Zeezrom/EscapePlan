"use client";

import Link from "next/link";
import { useMemo } from "react";

import type { DemoProposal } from "@/server/demoDataset";
import { useLocalStorageJson } from "@/lib/useLocalStorage";

const PROPOSALS_KEY = "ep_demo_admin:proposals";
const VOTES_KEY = "ep_demo_votes";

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

export function DemoGovernanceClient({
  baseProposals,
  handle,
}: {
  baseProposals: DemoProposal[];
  handle: string;
}) {
  const extra = useLocalStorageJson<DemoProposal[]>(PROPOSALS_KEY, []);
  const votes = useLocalStorageJson<VoteMap>(VOTES_KEY, {});

  const proposals = useMemo(() => {
    const all = [...extra, ...baseProposals];
    // newest first
    return all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [baseProposals, extra]);

  return (
    <div className="space-y-2">
      {proposals.map((p) => {
        const closed = isClosed(p.closeAt);
        const status = closed && p.status === "OPEN" ? "CLOSED" : p.status;
        const t = tally(votes[p.id]);
        const mine = votes[p.id]?.[handle] ?? null;

        return (
          <Link
            key={p.id}
            href={`/proposal/${p.id}`}
            className="ep-panel block rounded-2xl p-4 hover:bg-slate-950/60"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-100">
                  {p.title}
                </div>
                <div className="mt-1 text-sm text-slate-300 line-clamp-2">
                  {p.body}
                </div>
              </div>
              <div className="ep-chip shrink-0 rounded-full px-2 py-1 text-xs text-slate-200">
                {status}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
              <span className="ep-chip rounded-full px-2 py-1">Yes: {t.YES}</span>
              <span className="ep-chip rounded-full px-2 py-1">No: {t.NO}</span>
              <span className="ep-chip rounded-full px-2 py-1">Abstain: {t.ABSTAIN}</span>
              <span className="ep-chip rounded-full px-2 py-1">Total: {t.total}</span>
              {mine ? (
                <span className="ep-chip-strong rounded-full px-2 py-1">
                  Your vote: {mine}
                </span>
              ) : null}
            </div>

            <div className="mt-2 text-xs text-slate-400">
              Quorum: {p.quorumCount} · Closes {new Date(p.closeAt).toLocaleString()}
            </div>
          </Link>
        );
      })}
      {proposals.length === 0 ? (
        <div className="text-sm text-slate-300">No proposals yet.</div>
      ) : null}
    </div>
  );
}

