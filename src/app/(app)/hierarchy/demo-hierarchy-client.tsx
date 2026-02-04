"use client";

import { useMemo } from "react";

import type { DemoTribe } from "@/server/demoDataset";
import { labelForStyleKey } from "@/server/tribeStyle";
import { useLocalStorageJson } from "@/lib/useLocalStorage";
import { HierarchyTree, type HierarchyTribeNode } from "@/components/HierarchyTree";

const TRIBES_KEY = "ep_demo_admin:tribes";

function stableCount(input: string, min: number, span: number) {
  let x = 0;
  for (let i = 0; i < input.length; i++) x = (x * 31 + input.charCodeAt(i)) >>> 0;
  return min + (x % span);
}

export function DemoHierarchyClient(props: {
  villageName: string;
  villageTagline: string;
  villageLeaderHandle: string;
  baseTribes: DemoTribe[];
  yourHandle: string;
  yourTribeId: string | null;
}) {
  const extraTribes = useLocalStorageJson<DemoTribe[]>(TRIBES_KEY, []);

  const tribes = useMemo(() => {
    const merged = [...props.baseTribes, ...extraTribes];
    const seen = new Set<string>();
    return merged.filter((t) => {
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });
  }, [props.baseTribes, extraTribes]);

  const tribeNodes = useMemo<HierarchyTribeNode[]>(
    () =>
      tribes.map((t) => {
        const isYours = props.yourTribeId === t.id;
        const memberCount = stableCount(t.id, 8, 33) + (isYours ? 1 : 0);
        return {
          id: t.id,
          name: t.name,
          description: t.description,
          chiefHandle: t.leaderHandle,
          memberCount,
          metaLabel: `Style: ${labelForStyleKey(t.styleKey)}`,
        };
      }),
    [props.yourTribeId, tribes],
  );

  return (
    <HierarchyTree
      villageName={props.villageName}
      villageTagline={props.villageTagline}
      villageLeaderHandle={props.villageLeaderHandle}
      yourHandle={props.yourHandle}
      yourTribeId={props.yourTribeId}
      tribes={tribeNodes}
      showTribeLinks
    />
  );
}

