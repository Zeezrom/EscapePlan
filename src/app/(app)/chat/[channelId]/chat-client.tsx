"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { supabase } from "@/lib/supabaseClient";

type Msg = {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
};

export function ChannelChatClient({ channelId }: { channelId: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const realtimeKey = useMemo(() => `messages:${channelId}`, [channelId]);

  useEffect(() => {
    void (async () => {
      const res = await fetch(`/api/channels/${channelId}/messages`);
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Failed to load messages.");
        return;
      }
      const data = (await res.json()) as { messages: Msg[] };
      setMessages(data.messages);
      requestAnimationFrame(() =>
        bottomRef.current?.scrollIntoView({ block: "end" }),
      );
    })();

    const channel = supabase
      .channel(realtimeKey)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "Message",
          filter: `channelId=eq.${channelId}`,
        },
        (payload) => {
          const row = payload.new as unknown as {
            id: string;
            authorId: string;
            content: string;
            createdAt: string;
          };
          setMessages((prev) => [...prev, row]);
          requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ block: "end" }));
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [channelId, realtimeKey]);

  async function send() {
    const text = content.trim();
    if (!text) return;
    setSending(true);
    setError(null);
    const res = await fetch(`/api/channels/${channelId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: text }),
    });
    setSending(false);
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Failed to send message.");
      return;
    }
    setContent("");
  }

  return (
    <div className="flex h-[65dvh] flex-col">
      <div className="flex-1 space-y-2 overflow-y-auto rounded-xl bg-zinc-50 p-3">
        {messages.map((m) => (
          <div key={m.id} className="rounded-lg bg-white p-2 text-sm">
            <div className="text-xs text-zinc-500">{new Date(m.createdAt).toLocaleString()}</div>
            <div className="mt-1 whitespace-pre-wrap text-zinc-900">{m.content}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error ? <div className="mt-2 text-sm text-red-700">{error}</div> : null}

      <div className="mt-3 flex gap-2">
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a message…"
          className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-200"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <button
          onClick={() => void send()}
          disabled={sending}
          className="rounded-xl bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
        >
          Send
        </button>
      </div>
    </div>
  );
}

