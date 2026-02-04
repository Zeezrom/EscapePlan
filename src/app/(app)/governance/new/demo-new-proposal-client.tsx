"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import type { DemoProposal } from "@/server/demoDataset";
import { notifyLocalStorageChange, useLocalStorageJson } from "@/lib/useLocalStorage";

const PROPOSALS_KEY = "ep_demo_admin:proposals";

type ProposalType = DemoProposal["type"];
type ProposalScope = DemoProposal["scope"];

function saveJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  notifyLocalStorageChange();
}

export function DemoNewProposalClient({ handle }: { handle: string }) {
  const router = useRouter();
  const existing = useLocalStorageJson<DemoProposal[]>(PROPOSALS_KEY, []);

  const [type, setType] = useState<ProposalType>("POLICY_CHANGE");
  const [scope, setScope] = useState<ProposalScope>("VILLAGE_MEMBERS");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [quorumCount, setQuorumCount] = useState(3);
  const [durationHours, setDurationHours] = useState(72);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [previewNow, setPreviewNow] = useState(() => new Date());
  useEffect(() => {
    // Keep "closes at" preview stable-ish and avoid impure calls in render.
    const i = setInterval(() => setPreviewNow(new Date()), 60_000);
    return () => clearInterval(i);
  }, []);
  const closeAt = useMemo(() => {
    return new Date(previewNow.getTime() + durationHours * 60 * 60 * 1000);
  }, [durationHours, previewNow]);

  function create(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const t = title.trim();
    const b = body.trim();
    if (t.length < 4) return setError("Title is too short.");
    if (b.length < 10) return setError("Body is too short.");
    if (quorumCount < 1) return setError("Quorum must be at least 1.");

    setSaving(true);
    const p: DemoProposal = {
      id: `demo-proposal-${crypto.randomUUID()}`,
      type,
      title: t,
      body: b,
      status: "OPEN",
      scope,
      quorumCount,
      createdAt: new Date().toISOString(),
      closeAt: closeAt.toISOString(),
    };

    const next = [p, ...existing];
    saveJson(PROPOSALS_KEY, next);
    setSaving(false);

    router.push(`/proposal/${p.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={create} className="space-y-4">
      <div className="ep-panel rounded-2xl p-4">
        <div className="text-sm font-semibold text-slate-100">Create proposal</div>
        <div className="mt-2 text-sm text-slate-300">
          Public tallies are shown while voting is open.
        </div>
      </div>

      <div className="ep-panel rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">Type</div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ProposalType)}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-[color:var(--ep-accent)]/40"
            >
              <option value="POLICY_CHANGE">Policy Change</option>
              <option value="ELECTION">Election</option>
              <option value="BUDGET_RESOURCE">Budget/Resource</option>
              <option value="OTHER">Other</option>
            </select>
          </label>

          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">Scope</div>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value as ProposalScope)}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-[color:var(--ep-accent)]/40"
            >
              <option value="VILLAGE_MEMBERS">Village-wide</option>
              <option value="TRIBE_MEMBERS">Tribe members</option>
            </select>
          </label>
        </div>

        <label className="block">
          <div className="mb-1 text-sm font-medium text-slate-200">Title</div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-[color:var(--ep-accent)]/40"
            placeholder="e.g. Adopt marketplace safety rules"
          />
        </label>

        <label className="block">
          <div className="mb-1 text-sm font-medium text-slate-200">Body</div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={6}
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-[color:var(--ep-accent)]/40"
            placeholder="Describe the change, the rationale, and what success looks like."
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">Quorum</div>
            <input
              type="number"
              min={1}
              value={quorumCount}
              onChange={(e) => setQuorumCount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-[color:var(--ep-accent)]/40"
            />
            <div className="mt-1 text-xs text-slate-400">
              Minimum total votes required.
            </div>
          </label>

          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">
              Voting window
            </div>
            <select
              value={durationHours}
              onChange={(e) => setDurationHours(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-[color:var(--ep-accent)]/40"
            >
              <option value={24}>24 hours</option>
              <option value={72}>3 days</option>
              <option value={168}>7 days</option>
            </select>
            <div className="mt-1 text-xs text-slate-400">
              Closes {closeAt.toLocaleString()}
            </div>
          </label>
        </div>

        <div className="text-xs text-slate-500">
          Demo: created by @{handle}. Votes are public tallies while open.
        </div>
      </div>

      {error ? <div className="text-sm text-red-300">{error}</div> : null}

      <button
        disabled={saving}
        className="ep-btn-primary w-full rounded-xl px-3 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {saving ? "Creating…" : "Create & open voting"}
      </button>
    </form>
  );
}

