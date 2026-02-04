"use client";

import Link from "next/link";

import { AvatarClient } from "@/components/AvatarClient";

export function LoadoutCard(props: {
  mode: "demo" | "db";
  handle: string;
  displayName?: string | null;
  tribeName?: string | null;
  tags?: string[];
  avatarSrc?: string | null;
}) {
  return (
    <section className="ep-panel rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <AvatarClient
            alt="avatar"
            size={48}
            src={props.avatarSrc ?? null}
            demoLocalStorageKey={props.mode === "demo" ? "ep_demo_avatar" : undefined}
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              LOADOUT
            </div>
            <div className="mt-0.5 truncate text-sm font-semibold text-slate-100">
              {props.displayName?.trim() ? props.displayName : `@${props.handle}`}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono">@{props.handle}</span>
              {props.tribeName ? (
                <span className="ep-chip rounded-full px-2 py-0.5 text-slate-200">
                  {props.tribeName}
                </span>
              ) : (
                <span className="text-slate-500">No tribe</span>
              )}
            </div>
          </div>
        </div>

        <Link
          href="/settings/profile"
          className="ep-chip rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-black/30"
        >
          View
        </Link>
      </div>

      {props.tags?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {props.tags.slice(0, 6).map((t) => (
            <span
              key={t}
              className="ep-chip rounded-full px-2 py-1 text-xs text-slate-200"
            >
              {t}
            </span>
          ))}
        </div>
      ) : (
        <div className="mt-3 text-xs text-slate-500">
          Add skills in onboarding/profile.
        </div>
      )}
    </section>
  );
}

