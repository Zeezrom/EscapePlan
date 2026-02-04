"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLocalStorageJson } from "@/lib/useLocalStorage";

type Tribe = {
  id: string;
  name: string;
  description: string | null;
  styleKey?: string;
};

function toTags(raw: string) {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
}

async function fileToDataUrl(file: File) {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `data:${file.type};base64,${btoa(binary)}`;
}

export function CharacterCreationForm(props: {
  mode: "demo" | "db";
  initialHandle: string;
  initialDisplayName?: string;
  initialBio?: string;
  initialTags?: string[];
  initialImage?: string;
  initialTribeId?: string | null;
  tribes: Tribe[];
}) {
  const router = useRouter();
  const [handle, setHandle] = useState(props.initialHandle);
  const [displayName, setDisplayName] = useState(props.initialDisplayName ?? "");
  const [bio, setBio] = useState(props.initialBio ?? "");
  const [tagsRaw, setTagsRaw] = useState((props.initialTags ?? []).join(", "));
  const extraDemoTribes = useLocalStorageJson<Tribe[]>(
    props.mode === "demo" ? "ep_demo_admin:tribes" : undefined,
    [],
  );
  const tribes = useMemo(() => {
    return props.mode === "demo"
      ? [...props.tribes, ...extraDemoTribes]
      : props.tribes;
  }, [extraDemoTribes, props.mode, props.tribes]);

  const [tribeId, setTribeId] = useState<string>(
    props.initialTribeId && tribes.some((t) => t.id === props.initialTribeId)
      ? props.initialTribeId
      : (tribes[0]?.id ?? ""),
  );

  const [imageDataUrl, setImageDataUrl] = useState<string>(props.initialImage ?? "");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving">("idle");

  const tags = useMemo(() => toTags(tagsRaw), [tagsRaw]);

  async function onPickAvatar(file: File | null) {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Avatar must be an image.");
      return;
    }
    if (file.size > 250_000) {
      setError("Avatar too large (max ~250KB for MVP).");
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setImageDataUrl(dataUrl);
    if (props.mode === "demo") {
      localStorage.setItem("ep_demo_avatar", dataUrl);
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setError(null);

    const selected = tribes.find((t) => t.id === tribeId);
    const payload = {
      handle,
      displayName,
      bio,
      tags,
      tribeId,
      tribeStyleKey: selected?.styleKey ?? null,
      image: imageDataUrl || null,
    };

    const res = await fetch(
      props.mode === "demo" ? "/api/demo/profile" : "/api/profile/complete",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    setStatus("idle");
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Could not save profile.");
      return;
    }

    router.push("/village");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <section className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">Identity</div>

        <div className="mt-3 space-y-2">
          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">Handle</div>
            <input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
              placeholder="e.g. road_runner"
            />
            <div className="mt-1 text-xs text-slate-400">
              Letters/numbers/underscore only. No spaces.
            </div>
          </label>

          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">
              Display name
            </div>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
              placeholder="e.g. Taylor"
            />
          </label>

          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">Bio</div>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
              placeholder="What do you do? What can you help with?"
            />
          </label>

          <label className="block">
            <div className="mb-1 text-sm font-medium text-slate-200">
              Skills / tags
            </div>
            <input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
              placeholder="gardening, repair, rides, childcare"
            />
            <div className="mt-1 text-xs text-slate-400">
              Comma-separated. Preview: {tags.length ? tags.join(" · ") : "—"}
            </div>
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">Avatar</div>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-14 w-14 overflow-hidden rounded-xl border border-slate-800 bg-black/30">
            {imageDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageDataUrl}
                alt="avatar preview"
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => void onPickAvatar(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-700"
          />
        </div>
        <div className="mt-2 text-xs text-slate-400">
          MVP note: stored as a data URL for now (Phase 2: real image storage).
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">Choose a tribe</div>
        <div className="mt-3 space-y-2">
          {tribes.map((t) => (
            <label
              key={t.id}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-800 bg-black/20 p-3 hover:bg-black/30"
            >
              <input
                type="radio"
                name="tribeId"
                value={t.id}
                checked={tribeId === t.id}
                onChange={() => setTribeId(t.id)}
                className="mt-1"
              />
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-100">{t.name}</div>
                  {t.styleKey ? (
                    <div className="rounded-full border border-slate-700/60 bg-black/20 px-2 py-0.5 text-xs text-slate-300">
                      {t.styleKey}
                    </div>
                  ) : null}
                </div>
                <div className="mt-1 text-sm text-slate-300">{t.description}</div>
              </div>
            </label>
          ))}
        </div>
      </section>

      {error ? <div className="text-sm text-red-300">{error}</div> : null}

      <button
        disabled={status === "saving"}
        className="ep-btn-primary w-full rounded-xl px-3 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {status === "saving" ? "Saving…" : "Enter the village"}
      </button>
    </form>
  );
}

