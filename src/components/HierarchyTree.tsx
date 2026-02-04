import Link from "next/link";

export type HierarchyTribeNode = {
  id: string;
  name: string;
  description?: string | null;
  chiefHandle?: string | null;
  memberCount?: number | null;
  metaLabel?: string | null;
};

export function HierarchyTree(props: {
  villageName: string;
  villageTagline?: string | null;
  villageLeaderHandle?: string | null;
  yourHandle?: string | null;
  yourTribeId?: string | null;
  tribes: HierarchyTribeNode[];
  showTribeLinks?: boolean;
}) {
  const leader = props.villageLeaderHandle?.trim()
    ? `@${props.villageLeaderHandle}`
    : "Unassigned";

  return (
    <div className="space-y-4">
      <section className="ep-panel rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-wide text-slate-400">
              HIERARCHY
            </div>
            <div className="mt-1 text-lg font-semibold text-slate-50">
              Village → Tribes
            </div>
            <div className="mt-1 text-sm text-slate-300">
              Village is the umbrella. Tribes are crews inside it.
            </div>
          </div>
          <div className="ep-chip rounded-xl px-3 py-2 text-xs font-semibold text-slate-200">
            Tree map
          </div>
        </div>
      </section>

      {/* Tree Map */}
      <section className="ep-panel rounded-2xl p-4">
        <div className="text-xs font-semibold tracking-wide text-slate-400">
          MAP
        </div>

        <div className="mt-4">
          {/* Root node */}
          <div className="flex justify-center">
            <div className="relative w-full max-w-md">
              <div className="rounded-2xl border-2 border-[color:var(--ep-border-strong)] bg-black/30 p-4 shadow-[0_0_0_1px_rgba(0,0,0,0.6)]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold tracking-wide text-slate-400">
                      VILLAGE
                    </div>
                    <div className="mt-1 text-lg font-semibold text-slate-50">
                      {props.villageName}
                    </div>
                    {props.villageTagline?.trim() ? (
                      <div className="mt-1 text-sm text-slate-300">
                        {props.villageTagline}
                      </div>
                    ) : null}
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="text-xs font-semibold tracking-wide text-slate-400">
                      LEADER
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-slate-100">
                      {leader}
                    </div>
                    <div className="mt-2 text-xs text-slate-400">
                      {props.tribes.length} tribes
                    </div>
                  </div>
                </div>

                {props.yourHandle?.trim() ? (
                  <div className="mt-3">
                    <span className="ep-chip inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold text-slate-200">
                      You: <span className="font-mono">@{props.yourHandle}</span>
                    </span>
                  </div>
                ) : null}
              </div>

              {/* Trunk line */}
              <div className="mx-auto h-6 w-px bg-[color:var(--ep-border)] opacity-80" />
            </div>
          </div>

          {/* Children */}
          <div className="relative mx-auto w-full max-w-md">
            {/* vertical spine */}
            <div className="absolute left-3 top-0 bottom-0 w-px bg-[color:var(--ep-border)] opacity-70" />

            <div className="space-y-3 pl-6">
              {props.tribes.map((t) => {
                const isYours = props.yourTribeId && props.yourTribeId === t.id;
                const chief = t.chiefHandle?.trim()
                  ? t.chiefHandle.startsWith("@")
                    ? t.chiefHandle
                    : `@${t.chiefHandle}`
                  : "Unassigned";

                return (
                  <div key={t.id} className="relative">
                    {/* branch connector */}
                    <div className="absolute left-[-9px] top-6 h-px w-6 bg-[color:var(--ep-border)] opacity-70" />

                    <div
                      className={[
                        "rounded-2xl border border-[color:var(--ep-border)] bg-black/25 p-4",
                        isYours ? "ring-2 ring-[color:var(--ep-glow)]" : "",
                      ].join(" ")}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <div className="text-xs font-semibold tracking-wide text-slate-400">
                              TRIBE
                            </div>
                            {isYours ? (
                              <span className="rounded-full border border-[color:var(--ep-border)] bg-black/20 px-2 py-0.5 text-xs font-semibold text-[color:var(--ep-accent)]">
                                your tribe
                              </span>
                            ) : null}
                          </div>

                          <div className="mt-1 text-base font-semibold text-slate-50">
                            {props.showTribeLinks ? (
                              <Link className="hover:underline" href={`/tribe/${t.id}`}>
                                {t.name}
                              </Link>
                            ) : (
                              t.name
                            )}
                          </div>

                          {t.description?.trim() ? (
                            <div className="mt-1 text-sm text-slate-300">
                              {t.description}
                            </div>
                          ) : null}
                        </div>

                        <div className="shrink-0 text-right">
                          {typeof t.memberCount === "number" ? (
                            <div className="ep-chip rounded-full px-2 py-1 text-xs text-slate-200">
                              {t.memberCount} members
                            </div>
                          ) : null}
                          {t.metaLabel?.trim() ? (
                            <div className="mt-2 text-xs text-slate-400">
                              {t.metaLabel}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-[color:var(--ep-border)] bg-black/20 p-3">
                          <div className="text-xs font-semibold tracking-wide text-slate-400">
                            CHIEF
                          </div>
                          <div className="mt-1 font-mono text-sm font-semibold text-slate-100">
                            {chief}
                          </div>
                          <div className="mt-1 text-xs text-slate-400">
                            Elected by members
                          </div>
                        </div>
                        <div className="rounded-2xl border border-[color:var(--ep-border)] bg-black/20 p-3">
                          <div className="text-xs font-semibold tracking-wide text-slate-400">
                            SCOPE
                          </div>
                          <div className="mt-1 text-sm font-semibold text-slate-100">
                            Tribe channels
                          </div>
                          <div className="mt-1 text-xs text-slate-400">
                            Proposals + projects
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Legend */}
      <section className="ep-panel rounded-2xl p-4 text-sm text-slate-300">
        <div className="text-xs font-semibold tracking-wide text-slate-400">
          LEGEND
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[color:var(--ep-border)] bg-black/20 p-3">
            <div className="text-sm font-semibold text-slate-100">Village</div>
            <div className="mt-1 text-xs text-slate-400">
              Shared rules + announcements + invites.
            </div>
          </div>
          <div className="rounded-2xl border border-[color:var(--ep-border)] bg-black/20 p-3">
            <div className="text-sm font-semibold text-slate-100">Tribe</div>
            <div className="mt-1 text-xs text-slate-400">
              Focused crew with a chief and its own channels.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

