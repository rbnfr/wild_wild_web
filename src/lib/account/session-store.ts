"use client";
import { useSyncExternalStore } from "react";
import { hasSessionHint } from "./api";

// Signing in or out on one page updates every component that shows the
// session (the header link, the pet walker) without a reload.
const EVENT = "pet-session-change";

export const notifySessionChange = () => window.dispatchEvent(new Event(EVENT));

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  // Another tab signing in or out changes the cookie too.
  window.addEventListener("focus", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("focus", callback);
  };
}

/** Whether the browser holds a session. Always false in the static HTML. */
export function useSignedIn() {
  return useSyncExternalStore(
    subscribe,
    () => hasSessionHint(),
    () => false,
  );
}
