"use client";

import { useLocalStorageValue } from "@/lib/useLocalStorage";

export function AvatarClient({
  size = 32,
  src,
  alt,
  demoLocalStorageKey,
}: {
  size?: number;
  src?: string | null;
  alt: string;
  demoLocalStorageKey?: string;
}) {
  const demoSrc = useLocalStorageValue(demoLocalStorageKey);

  const finalSrc = src ?? demoSrc;

  return (
    <div
      className="shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-black/30"
      style={{ width: size, height: size }}
      aria-label={alt}
    >
      {finalSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={finalSrc} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
          —
        </div>
      )}
    </div>
  );
}

