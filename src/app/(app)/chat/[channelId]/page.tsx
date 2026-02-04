import { ChannelChatClient } from "./chat-client";
import { DemoChatClient } from "./demo-chat-client";
import { getDemoSession } from "@/server/demoMode";
import { getDemoDataset } from "@/server/demoDataset";

export default async function ChannelChatPage({
  params,
}: {
  params: Promise<{ channelId: string }>;
}) {
  const { channelId } = await params;
  const demo = await getDemoSession();
  const demoData = demo ? getDemoDataset() : null;
  const channel =
    demoData?.channels.find((c) => c.id === channelId) ?? null;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        <div className="text-sm font-semibold text-slate-100">
          {channel ? `#${channel.name}` : "Chat"}
        </div>
        <div className="mt-1 text-sm text-slate-300">
          {channel?.blurb ?? `Channel ID: ${channelId}`}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-700/60 bg-slate-950/40 p-4">
        {demo ? (
          <DemoChatClient channelId={channelId} handle={demo.handle} />
        ) : (
          <ChannelChatClient channelId={channelId} />
        )}
      </div>
    </div>
  );
}

