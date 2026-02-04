"use client";

import Link from "next/link";
import { AvatarClient } from "@/components/AvatarClient";

export function ProfileClient(props: {
  mode: "demo" | "db";
  handle: string;
  displayName: string | null;
  tribeName: string | null;
  bio: string | null;
  tags: string[];
  avatarSrc?: string | null;
}) {
  return (
    <div className="space-y-4">
      <div className="ep-panel rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <AvatarClient
            alt="avatar"
            size={64}
            src={props.avatarSrc ?? null}
            demoLocalStorageKey={props.mode === "demo" ? "ep_demo_avatar" : undefined}
          />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-semibold text-slate-100">
              {props.displayName?.trim() ? props.displayName : `@${props.handle}`}
            </div>
            <div className="mt-1 text-sm text-slate-300">
              <span className="font-mono">@{props.handle}</span>
              {props.tribeName ? (
                <>
                  {" "}
                  ·{" "}
                  <span className="ep-chip rounded-full px-2 py-0.5 text-xs text-slate-200">
                    {props.tribeName}
                  </span>
                </>
              ) : (
                <>
                  {" "}
                  · <span className="text-slate-500">No tribe</span>
                </>
              )}
            </div>
          </div>
        </div>

        {props.bio ? (
          <div className="mt-4 text-sm text-slate-300 whitespace-pre-wrap">
            {props.bio}
          </div>
        ) : (
          <div className="mt-4 text-sm text-slate-500">
            No bio yet.
          </div>
        )}

        <div className="mt-4">
          <div className="text-xs font-semibold tracking-wide text-slate-400">
            SKILLS
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {props.tags.length ? (
              props.tags.map((t) => (
                <span
                  key={t}
                className="ep-chip rounded-full px-2 py-1 text-xs text-slate-200"
                >
                  {t}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-500">No tags yet.</span>
            )}
          </div>
        </div>

        <div className="mt-5">
          <Link
            href="/settings/profile/edit"
            className="ep-btn-primary inline-flex w-full items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold text-white"
          >
            Edit profile
          </Link>
        </div>

        <div className="mt-3">
          <Link
            href="/hierarchy"
            className="inline-flex w-full items-center justify-center rounded-xl border border-[color:var(--ep-border)] bg-black/20 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-950/50"
          >
            View Village / Tribe hierarchy
          </Link>
        </div>
      </div>

      <div className="ep-panel rounded-2xl p-4 text-sm text-slate-300">
        Tip: changing your tribe updates the app’s accent style for your session.
      </div>
    </div>
  );
}

