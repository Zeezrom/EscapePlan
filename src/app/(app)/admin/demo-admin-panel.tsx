"use client";

import { useMemo, useState, type FormEvent } from "react";

import {
  getDemoDataset,
  type DemoBulletin,
  type DemoTribe,
} from "@/server/demoDataset";
import { notifyLocalStorageChange, useLocalStorageJson } from "@/lib/useLocalStorage";
import {
  TRIBE_STYLE_KEYS,
  labelForStyleKey,
  type TribeStyleKey,
} from "@/server/tribeStyle";

const TRIBES_KEY = "ep_demo_admin:tribes";
const BULLETINS_KEY = "ep_demo_admin:bulletins";

export function DemoAdminPanel() {
  const base = useMemo(() => getDemoDataset(), []);
  const [tribeName, setTribeName] = useState("");
  const [tribeDesc, setTribeDesc] = useState("");
  const [tribeLeaderHandle, setTribeLeaderHandle] = useState("you");
  const [tribeStyleKey, setTribeStyleKey] = useState<TribeStyleKey>("steel_blue");
  const [bulletinTitle, setBulletinTitle] = useState("");
  const [bulletinBody, setBulletinBody] = useState("");

  const extraTribes = useLocalStorageJson<DemoTribe[]>(TRIBES_KEY, []);
  const extraBulletins = useLocalStorageJson<DemoBulletin[]>(BULLETINS_KEY, []);

  const tribes = useMemo(() => [...base.tribes, ...extraTribes], [base.tribes, extraTribes]);

  const bulletins = useMemo(
    () => [...extraBulletins, ...base.bulletins],
    [base.bulletins, extraBulletins],
  );

  function createTribe(e: FormEvent) {
    e.preventDefault();
    const name = tribeName.trim();
    const description = tribeDesc.trim();
    const leaderHandle = tribeLeaderHandle.trim() || "you";
    if (!name || !description) return;

    const next = [...extraTribes];
    next.unshift({
      id: `demo-tribe-${crypto.randomUUID()}`,
      name,
      description,
      leaderHandle,
      styleKey: tribeStyleKey,
    });
    localStorage.setItem(TRIBES_KEY, JSON.stringify(next));
    notifyLocalStorageChange();
    setTribeName("");
    setTribeDesc("");
    setTribeLeaderHandle("you");
  }

  function createBulletin(e: FormEvent) {
    e.preventDefault();
    const title = bulletinTitle.trim();
    const body = bulletinBody.trim();
    if (!title || !body) return;

    const next = [...extraBulletins];
    next.unshift({
      id: `demo-bulletin-${crypto.randomUUID()}`,
      title,
      body,
      pinned: false,
      priority: "NORMAL",
      createdAt: new Date().toISOString(),
      expiresAt: null,
    });
    localStorage.setItem(BULLETINS_KEY, JSON.stringify(next));
    notifyLocalStorageChange();
    setBulletinTitle("");
    setBulletinBody("");
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">
          Tribes (Demo Mode)
        </div>
        <div className="mt-2 text-sm text-slate-300">
          Creates tribes in your browser only (localStorage).
        </div>

        <form className="mt-4 space-y-2" onSubmit={createTribe}>
          <input
            value={tribeName}
            onChange={(e) => setTribeName(e.target.value)}
            placeholder="Tribe name"
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
          />
          <input
            value={tribeLeaderHandle}
            onChange={(e) => setTribeLeaderHandle(e.target.value)}
            placeholder="Chief handle (e.g. warden)"
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
          />
          <textarea
            value={tribeDesc}
            onChange={(e) => setTribeDesc(e.target.value)}
            placeholder="Short description"
            rows={3}
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
          />
          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">
              Tribe style
            </div>
            <select
              value={tribeStyleKey}
              onChange={(e) => setTribeStyleKey(e.target.value as TribeStyleKey)}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-[color:var(--ep-accent)]/40"
            >
              {TRIBE_STYLE_KEYS.map((k) => (
                <option key={k} value={k}>
                  {labelForStyleKey(k)}
                </option>
              ))}
            </select>
            <div className="mt-1 text-xs text-slate-400">
              Sets the accent theme for members of this tribe.
            </div>
          </label>
          <button className="ep-btn-primary w-full rounded-xl px-3 py-2 text-sm font-semibold text-white">
            Create tribe
          </button>
        </form>

        <div className="mt-4 space-y-2">
          {tribes.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-slate-700/60 bg-black/20 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-semibold text-slate-100">{t.name}</div>
                <div className="rounded-full border border-slate-700/60 bg-black/20 px-2 py-0.5 text-xs text-slate-300">
                  {labelForStyleKey(t.styleKey)}
                </div>
              </div>
              <div className="mt-1 text-sm text-slate-300">{t.description}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">
          News / Bulletins (Demo Mode)
        </div>
        <div className="mt-2 text-sm text-slate-300">
          Posts bulletins locally; they’ll appear on the Bulletins page immediately.
        </div>

        <form className="mt-4 space-y-2" onSubmit={createBulletin}>
          <input
            value={bulletinTitle}
            onChange={(e) => setBulletinTitle(e.target.value)}
            placeholder="Bulletin title"
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
          />
          <textarea
            value={bulletinBody}
            onChange={(e) => setBulletinBody(e.target.value)}
            placeholder="Bulletin content"
            rows={4}
            className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
          />
          <button className="ep-btn-primary w-full rounded-xl px-3 py-2 text-sm font-semibold text-white">
            Post bulletin
          </button>
        </form>

        <div className="mt-4 space-y-2">
          {bulletins.slice(0, 6).map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-slate-700/60 bg-black/20 p-3"
            >
              <div className="text-sm font-semibold text-slate-100">{b.title}</div>
              <div className="mt-1 text-sm text-slate-300">{b.body}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">Invites (Demo Mode)</div>
        <div className="mt-2 text-sm text-slate-300">
          Demo Mode currently supports <span className="font-mono">DEMO-INVITE</span> only.
          (Phase 2: generate more demo invites + roles.)
        </div>
      </section>
    </div>
  );
}

