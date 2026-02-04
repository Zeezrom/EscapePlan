"use client";

import { useSyncExternalStore } from "react";

const LOCAL_EVENT = "ep_localstorage";

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  // Storage events fire across tabs. Same-tab writes won't trigger automatically,
  // so we also dispatch a custom event after writes in this app.
  window.addEventListener("storage", callback);
  window.addEventListener(LOCAL_EVENT, callback as EventListener);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LOCAL_EVENT, callback as EventListener);
  };
}

export function notifyLocalStorageChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(LOCAL_EVENT));
}

export function useLocalStorageValue(key?: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (!key) return null;
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
}

export function useLocalStorageJson<T>(key: string | undefined, fallback: T): T {
  const raw = useLocalStorageValue(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

