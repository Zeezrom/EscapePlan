"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { getDemoDataset } from "@/server/demoDataset";
import { notifyLocalStorageChange } from "@/lib/useLocalStorage";

type DemoMsg = {
  id: string;
  author: string;
  content: string;
  createdAt: string;
};

function storageKey(channelId: string) {
  return `ep_demo_chat:${channelId}`;
}

const INDEX_KEY = "ep_demo_chat_index";
type ChannelIndex = Record<
  string,
  { author: string; content: string; createdAt: string }
>;

export function DemoChatClient({
  channelId,
  handle,
}: {
  channelId: string;
  handle: string;
}) {
  const [messages, setMessages] = useState<DemoMsg[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(storageKey(channelId));
      if (!raw) return [];
      return JSON.parse(raw) as DemoMsg[];
    } catch {
      return [];
    }
  });
  const [content, setContent] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const seed = useMemo(() => {
    const demo = getDemoDataset();
    const chan = demo.channels.find((c) => c.id === channelId);
    const now = new Date().toISOString();
    const base: DemoMsg[] = [
      {
        id: "seed-1",
        author: "system",
        content:
          chan?.blurb ??
          "Demo chat is local-only (no DB). Messages are stored in your browser.",
        createdAt: now,
      },
      {
        id: "seed-2",
        author: "chief",
        content:
          "Keep it kind and legal. Use approximate locations only for trades.",
        createdAt: now,
      },
    ];
    return base;
  }, [channelId]);

  useEffect(() => {
    // If this channel has no stored messages, hydrate from seed.
    const raw = localStorage.getItem(storageKey(channelId));
    if (!raw) {
      setMessages(seed);
      localStorage.setItem(storageKey(channelId), JSON.stringify(seed));
      // update index with the latest seed message so home can show activity
      try {
        const last = seed[seed.length - 1];
        if (last) {
          const rawIdx = localStorage.getItem(INDEX_KEY);
          const idx = rawIdx ? (JSON.parse(rawIdx) as ChannelIndex) : {};
          idx[channelId] = {
            author: last.author,
            content: last.content,
            createdAt: last.createdAt,
          };
          localStorage.setItem(INDEX_KEY, JSON.stringify(idx));
        }
      } catch {
        // ignore
      }
    }
    // We only want to run this when channel changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelId]);

  useEffect(() => {
    // Ensure current channel has initial content.
    const raw = localStorage.getItem(storageKey(channelId));
    if (!raw) {
      localStorage.setItem(storageKey(channelId), JSON.stringify(seed));
      // Don't setState here (lint rule); initial state handles it.
      return;
    }
  }, [channelId, seed]);

  useEffect(() => {
    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ block: "end" }));
  }, [messages]);

  function persist(next: DemoMsg[]) {
    setMessages(next);
    localStorage.setItem(storageKey(channelId), JSON.stringify(next));
    notifyLocalStorageChange();

    const last = next[next.length - 1];
    if (last) {
      try {
        const raw = localStorage.getItem(INDEX_KEY);
        const idx = raw ? (JSON.parse(raw) as ChannelIndex) : {};
        idx[channelId] = { author: last.author, content: last.content, createdAt: last.createdAt };
        localStorage.setItem(INDEX_KEY, JSON.stringify(idx));
        notifyLocalStorageChange();
      } catch {
        // ignore demo index errors
      }
    }
  }

  function send() {
    const text = content.trim();
    if (!text) return;
    const next: DemoMsg[] = [
      ...messages,
      {
        id: crypto.randomUUID(),
        author: handle,
        content: text,
        createdAt: new Date().toISOString(),
      },
    ];
    persist(next);
    setContent("");
  }

  return (
    <div className="flex h-[65dvh] flex-col">
      <div className="flex-1 space-y-2 overflow-y-auto rounded-xl border border-slate-800 bg-black/20 p-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className="rounded-lg border border-slate-800/70 bg-black/30 p-2 text-sm"
          >
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono">@{m.author}</span>
              <span>{new Date(m.createdAt).toLocaleTimeString()}</span>
            </div>
            <div className="mt-1 whitespace-pre-wrap text-slate-100">{m.content}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a message…"
          className="flex-1 rounded-xl border border-slate-800 bg-black/20 px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-400/40"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button
          onClick={send}
          className="ep-btn-primary rounded-xl px-3 py-2 text-sm font-semibold text-white"
        >
          Send
        </button>
      </div>

      <div className="mt-2 text-xs text-slate-500">
        Demo-only: messages live in your browser (no DB, no realtime).
      </div>
    </div>
  );
}

