"use client";

import { useState } from "react";
import Link from "next/link";

export type BellItem = { id: string; title_ar: string; body_ar: string; sent_at: string | null };

/* img-019: the bell opens a panel over the page with the latest notifications. */
export function BellPanel({ items }: { items: BellItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bell">
      <button
        className="round-btn round-btn--bell"
        type="button"
        aria-label="الإشعارات"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      />
      {open ? (
        <div className="bell__panel" role="dialog" aria-label="الإشعارات">
          <div className="bell__head">
            <h2 className="bell__title">الإشعارات</h2>
          </div>
          {items.length ? (
            <ul className="bell__list">
              {items.slice(0, 3).map((item) => (
                <li className="bell__row" key={item.id}>
                  <span className="bell__icon" aria-hidden />
                  <span className="bell__copy">
                    <span className="bell__row-title">{item.title_ar}</span>
                    <span className="bell__row-sub">{item.body_ar}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="bell__empty">مفيش إشعارات لسه. أول ما يوصلك حاجة من الفريق، هتلاقيها هنا.</p>
          )}
          <Link className="btn btn--block bell__all" href="/app/notifications" onClick={() => setOpen(false)}>
            شوف كل الإشعارات
          </Link>
        </div>
      ) : null}
    </div>
  );
}
