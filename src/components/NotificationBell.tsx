"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const SEEN_KEY = "bsl_notif_seen";

export function NotificationBell() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let alive = true;
    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data: { times?: string[] }) => {
        if (!alive) return;
        const seen = window.localStorage.getItem(SEEN_KEY);
        const times = (data.times ?? []).filter(Boolean);
        const unseen = seen ? times.filter((t) => t > seen) : times;
        setCount(unseen.length);
      })
      .catch(() => setCount(0));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Link href="/app/notifications" className="nav-item">
      <span aria-hidden>🔔</span>
      الإشعارات
      {count ? <span className="nav-count">{count}</span> : null}
    </Link>
  );
}
