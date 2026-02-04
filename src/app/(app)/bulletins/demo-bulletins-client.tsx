"use client";

import { useMemo } from "react";

import type { DemoBulletin } from "@/server/demoDataset";

const BULLETINS_KEY = "ep_demo_admin:bulletins";

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function DemoBulletinsClient({
  baseBulletins,
}: {
  baseBulletins: DemoBulletin[];
}) {
  const bulletins = useMemo(() => {
    const extra = loadJson<DemoBulletin[]>(BULLETINS_KEY, []);
    return [...extra, ...baseBulletins];
  }, [baseBulletins]);

  return (
    <div className="space-y-2">
      {bulletins.map((b) => (
        <div
          key={b.id}
          className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="text-sm font-semibold text-slate-100">
              {b.pinned ? "📌 " : ""}
              {b.title}
            </div>
            <div className="shrink-0 rounded-full border border-slate-700/60 bg-black/20 px-2 py-1 text-xs text-slate-200">
              {b.priority}
            </div>
          </div>
          <div className="mt-2 text-sm text-slate-300">{b.body}</div>
          <div className="mt-3 text-xs text-slate-400">
            {new Date(b.createdAt).toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}

