"use client";

import { useEffect } from "react";

const SEEN_KEY = "bsl_notif_seen";

export function MarkSeen() {
  useEffect(() => {
    window.localStorage.setItem(SEEN_KEY, new Date().toISOString());
  }, []);
  return null;
}
