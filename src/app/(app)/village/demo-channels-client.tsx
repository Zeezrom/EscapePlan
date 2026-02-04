"use client";

import Link from "next/link";

import { useLocalStorageJson } from "@/lib/useLocalStorage";

type Channel = {
  id: string;
  name: string;
  scope: "village" | "tribe";
  blurb?: string;
};

const INDEX_KEY = "ep_demo_chat_index";
type ChannelIndex = Record<
  string,
  { author: string; content: string; createdAt: string }
>;

function previewLine(s: string) {
  const trimmed = s.trim();
  if (!trimmed) return "";
  const lines = trimmed.split("\n").filter(Boolean);
  return lines[lines.length - 1] ?? trimmed;
}

export function DemoChannelsClient({
  channels,
}: {
  channels: Channel[];
}) {
  const index = useLocalStorageJson<ChannelIndex>(INDEX_KEY, {});

  return (
    <div className="space-y-2">
      {channels.map((c) => {
        const last = index[c.id];
        return (
          <Link
            key={c.id}
            href={`/chat/${c.id}`}
            className="ep-panel block rounded-2xl p-4 hover:bg-slate-950/60"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-100">
                  #{c.name}
                </div>
                <div className="mt-1 text-sm text-slate-300 line-clamp-2">
                  {last
                    ? `${previewLine(last.content)}`
                    : c.blurb ?? "Jump in and say hello."}
                </div>
                {last ? (
                  <div className="mt-2 text-xs text-slate-400">
                    @{last.author} · {new Date(last.createdAt).toLocaleTimeString()}
                  </div>
                ) : null}
              </div>
              <div className="ep-chip shrink-0 rounded-full px-2 py-1 text-xs text-slate-200">
                {c.scope === "tribe" ? "TRIBE" : "VILLAGE"}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

