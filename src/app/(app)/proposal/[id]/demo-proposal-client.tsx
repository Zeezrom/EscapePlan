"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import type { DemoProposal } from "@/server/demoDataset";
import { notifyLocalStorageChange, useLocalStorageJson } from "@/lib/useLocalStorage";

const PROPOSALS_KEY = "ep_demo_admin:proposals";
const VOTES_KEY = "ep_demo_votes";

type VoteChoice = "YES" | "NO" | "ABSTAIN";
type VoteMap = Record<string, Record<string, VoteChoice>>; // proposalId -> handle -> choice

function saveJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  notifyLocalStorageChange();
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

function msRemaining(closeAtIso: string) {
  return new Date(closeAtIso).getTime() - Date.now();
}

function formatRemaining(ms: number) {
  if (ms <= 0) return "Closed";
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h >= 24) {
    const d = Math.floor(h / 24);
    const hh = h % 24;
    return `${d}d ${hh}h`;
  }
  return `${h}h ${m}m`;
}

export function DemoProposalClient({
  id,
  baseProposal,
  handle,
}: {
  id: string;
  baseProposal: DemoProposal | null;
  handle: string;
}) {
  const extra = useLocalStorageJson<DemoProposal[]>(PROPOSALS_KEY, []);
  const votes = useLocalStorageJson<VoteMap>(VOTES_KEY, {});

  const proposal = useMemo(() => {
    return extra.find((p) => p.id === id) ?? baseProposal;
  }, [baseProposal, extra, id]);

  const myVote = proposal ? votes[proposal.id]?.[handle] ?? null : null;
  const t = proposal ? tally(votes[proposal.id]) : tally(undefined);
  const closed = proposal ? msRemaining(proposal.closeAt) <= 0 : false;
  const quorumMet = proposal ? t.total >= proposal.quorumCount : false;

  const [nowTick, setNowTick] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setNowTick((n) => n + 1), 30_000);
    return () => clearInterval(i);
  }, []);

  function cast(choice: VoteChoice) {
    if (!proposal) return;
    if (closed) return;
    const next = { ...(votes[proposal.id] ?? {}) };
    next[handle] = choice;
    const all: VoteMap = { ...votes, [proposal.id]: next };
    saveJson(VOTES_KEY, all);
  }

  if (!proposal) {
    return (
      <div className="ep-panel rounded-2xl p-4 text-sm text-slate-300">
        Proposal not found.
      </div>
    );
  }

  const remaining = formatRemaining(msRemaining(proposal.closeAt));
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _tick = nowTick; // re-render timer

  return (
    <div className="space-y-4">
      <div className="ep-panel rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              {proposal.type} · {proposal.scope}
            </div>
            <div className="mt-1 text-lg font-semibold text-slate-50">
              {proposal.title}
            </div>
            <div className="mt-2 text-sm text-slate-300 whitespace-pre-wrap">
              {proposal.body}
            </div>
          </div>
          <div className="ep-chip rounded-full px-2 py-1 text-xs text-slate-200">
            {closed ? "CLOSED" : proposal.status}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="ep-chip rounded-xl px-3 py-2">
            <div className="text-xs text-slate-400">Closes</div>
            <div className="font-semibold text-slate-100">
              {new Date(proposal.closeAt).toLocaleString()}
            </div>
            <div className="mt-1 text-xs text-slate-400">Time left: {remaining}</div>
          </div>
          <div className="ep-chip rounded-xl px-3 py-2">
            <div className="text-xs text-slate-400">Quorum</div>
            <div className="font-semibold text-slate-100">
              {t.total}/{proposal.quorumCount} votes
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {quorumMet ? "Quorum met" : "Quorum not met yet"}
            </div>
          </div>
        </div>
      </div>

      <div className="ep-panel rounded-2xl p-4">
        <div className="text-sm font-semibold text-slate-100">Public tallies</div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-sm">
          <div className="ep-chip rounded-xl px-3 py-2">
            <div className="text-xs text-slate-400">Yes</div>
            <div className="text-lg font-semibold text-slate-100">{t.YES}</div>
          </div>
          <div className="ep-chip rounded-xl px-3 py-2">
            <div className="text-xs text-slate-400">No</div>
            <div className="text-lg font-semibold text-slate-100">{t.NO}</div>
          </div>
          <div className="ep-chip rounded-xl px-3 py-2">
            <div className="text-xs text-slate-400">Abstain</div>
            <div className="text-lg font-semibold text-slate-100">{t.ABSTAIN}</div>
          </div>
          <div className="ep-chip rounded-xl px-3 py-2">
            <div className="text-xs text-slate-400">Total</div>
            <div className="text-lg font-semibold text-slate-100">{t.total}</div>
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs font-semibold tracking-wide text-slate-400">
            CAST YOUR VOTE
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={closed}
              onClick={() => cast("YES")}
              className={`rounded-xl px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                myVote === "YES" ? "ep-btn-primary" : "bg-white/10 hover:bg-white/15"
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              disabled={closed}
              onClick={() => cast("NO")}
              className={`rounded-xl px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                myVote === "NO" ? "ep-btn-primary" : "bg-white/10 hover:bg-white/15"
              }`}
            >
              No
            </button>
            <button
              type="button"
              disabled={closed}
              onClick={() => cast("ABSTAIN")}
              className={`rounded-xl px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
                myVote === "ABSTAIN" ? "ep-btn-primary" : "bg-white/10 hover:bg-white/15"
              }`}
            >
              Abstain
            </button>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            Your vote: {myVote ?? "—"} · Votes are public tallies in MVP.
          </div>
        </div>

        <div className="mt-4 text-xs text-slate-500">
          Demo-only: votes are stored locally in your browser.
        </div>
        <div className="mt-2">
          <Link href="/governance" className="ep-link text-sm">
            ← Back to governance
          </Link>
        </div>
      </div>
    </div>
  );
}

