"use client";

import Link from "next/link";

import { AvatarClient } from "@/components/AvatarClient";

export function AppHeader(props: {
  handle: string;
  tribeName?: string | null;
  displayName?: string | null;
  isDemo?: boolean;
  avatarSrc?: string | null;
}) {
  const title = props.displayName?.trim() ? props.displayName : `@${props.handle}`;
  return (
    <header className="ep-divider sticky top-0 z-40 border-b bg-black/40 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <AvatarClient
            alt="avatar"
            size={34}
            src={props.avatarSrc}
            demoLocalStorageKey={props.isDemo ? "ep_demo_avatar" : undefined}
          />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold tracking-wide text-slate-100">
              {title}
              {props.isDemo ? (
                <span className="ml-2 text-xs font-normal text-slate-400">
                  (Demo)
                </span>
              ) : null}
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: "var(--ep-accent)" }}
                aria-hidden="true"
              />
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
          Profile
        </Link>
      </div>
    </header>
  );
}

