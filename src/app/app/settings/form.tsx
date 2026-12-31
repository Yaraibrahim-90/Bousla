"use client";

import { useActionState, useState } from "react";
import { saveSettingsAction } from "@/app/actions/study";
import { ar, countAr, nouns } from "@/lib/format";

const MINUTES = [10, 30, 40, 60];

export function SettingsForm({
  name,
  email,
  minutes,
  days,
  notify,
  privacy,
}: {
  name: string;
  email: string;
  minutes: number;
  days: number;
  notify: { daily: boolean; streak: boolean; community: boolean; badges: boolean };
  privacy: { progress: "me" | "community"; streak: boolean };
}) {
  const [state, formAction, pending] = useActionState(saveSettingsAction, {} as { ok?: boolean; error?: string });
  const [dayCount, setDayCount] = useState(days);
  const [flags, setFlags] = useState(notify);
  const [progress, setProgress] = useState<"me" | "community">(privacy.progress);
  const [streakShare, setStreakShare] = useState(privacy.streak);

  return (
    <form action={formAction} className="adm adm--stats">
      {/* right column: حسابك · وقتك · الإشعارات */}
      <div className="stg">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">حسابك</h2>
          </div>
          <div className="stg-account">
            <span className="stg-avatar" aria-hidden="true">
              {(name || "ب").trim().charAt(0)}
            </span>
            <div className="stg-account__body">
              <label className="adm-form__row">
                <span>الاسم</span>
                <input className="input" name="name" defaultValue={name} />
              </label>
            </div>
          </div>
          <div className="adm-form__row">
            <span>الإيميل</span>
            <div className="adm-row__meta" dir="ltr">
              {email}
            </div>
          </div>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">وقتك في اليوم</h2>
          </div>

          <div className="adm-form__row">
            <span>دقايق المذاكرة</span>
            <div className="adm-filters" style={{ margin: "4px 0 0" }}>
              {MINUTES.map((value) => (
                <label className={`adm-chip${minutes === value ? " adm-chip--on" : ""}`} key={value} style={{ cursor: "pointer" }}>
                  <input type="radio" name="minutes" value={value} defaultChecked={minutes === value} style={{ marginInlineEnd: 4 }} />
                  {ar(value)}
                </label>
              ))}
            </div>
          </div>

          <div className="stg-row stg-row--stack">
            <div>
              <div className="stg-row__t">أيام الأسبوع</div>
              <div className="stg-row__m"><span className="stg-count">{ar(dayCount)}</span> من ٧ أيام في الأسبوع — اضغط على اليوم اللي عايز تذاكر فيه</div>
            </div>
            <div className="stg-days">
              {[1, 2, 3, 4, 5, 6, 7].map((value) => (
                <button
                  type="button"
                  key={value}
                  className={`stg-day${value <= dayCount ? " stg-day--on" : ""}`}
                  onClick={() => setDayCount(value)}
                  aria-pressed={value <= dayCount}
                >
                  {ar(value)}
                </button>
              ))}
            </div>
          </div>
          <input type="hidden" name="days" value={dayCount} />
          <p className="me-empty">
            الوقت اللي بتغيّره هنا بيمشي على المراحل الجاية. لو عايز تغيّر خطة مرحلة شغالة، غيّره من صفحة المرحلة نفسها.
          </p>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">الإشعارات</h2>
          </div>
          {(
            [
              ["تذكير المذاكرة اليومي", "بيوصلك ٧ م كل يوم — تقدر تغيّر وقت التذكير", "daily"],
              ["تنبيه الستريك", "قبل ما يوم يخلص عليك من غير مذاكرة", "streak"],
              ["ردود المجتمع والتحديات", "لما حد يرد عليك أو يبدأ تحدي معاك", "community"],
              ["شارات وشهادات", "لما تطلع لك شارة أو تخلص مسار", "badges"],
            ] as const
          ).map(([title, note, key]) => (
            <label className="stg-row" key={key} style={{ cursor: "pointer" }}>
              <div>
                <div className="stg-row__t">{title}</div>
                <div className="stg-row__m">{note}</div>
              </div>
              <input
                type="checkbox"
                name={`notify_${key}`}
                defaultChecked={flags[key]}
                onChange={(event) => setFlags({ ...flags, [key]: event.target.checked })}
                style={{ position: "absolute", opacity: 0, width: 1, height: 1 }}
              />
              <span className={`stg-switch${flags[key] ? " stg-switch--on" : ""}`} aria-hidden="true">
                <i />
              </span>
            </label>
          ))}
        </section>
      </div>

      {/* left column: اللغة · الخصوصية · الأمان */}
      <div className="stg">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">اللغة</h2>
          </div>
          <div className="stg-row">
            <div>
              <div className="stg-row__t">لغة التطبيق</div>
              <div className="stg-row__m">الواجهة عربي. لغة المحتوى بتيجي من المصدر اللي بتختاره في صفحة المصادر.</div>
            </div>
          </div>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">الخصوصية</h2>
          </div>
          <div className="stg-row">
            <div>
              <div className="stg-row__t">مين يشوف تقدّمك</div>
              <div className="stg-row__m">{progress === "me" ? "أنا بس" : "المجتمع"}</div>
            </div>
            <div className="adm-filters" style={{ margin: 0 }}>
              {(
                [
                  ["me", "أنا بس"],
                  ["community", "المجتمع"],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={`adm-chip${progress === value ? " adm-chip--on" : ""}`}
                  style={{ cursor: "pointer" }}
                >
                  <input
                    type="radio"
                    name="privacy_progress"
                    value={value}
                    checked={progress === value}
                    onChange={() => setProgress(value)}
                    style={{ marginInlineEnd: 4 }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <label className="stg-row" style={{ cursor: "pointer" }}>
            <div>
              <div className="stg-row__t">مشاركة الستريك</div>
              <div className="stg-row__m">بيظهر جنب اسمك في التحديات</div>
            </div>
            <input
              type="checkbox"
              name="privacy_streak"
              defaultChecked={streakShare}
              onChange={(event) => setStreakShare(event.target.checked)}
              style={{ position: "absolute", opacity: 0, width: 1, height: 1 }}
            />
            <span className={`stg-switch${streakShare ? " stg-switch--on" : ""}`} aria-hidden="true">
              <i />
            </span>
          </label>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">الأمان</h2>
          </div>
          <div className="stg-row">
            <div>
              <div className="stg-row__t">كلمة السر</div>
              <div className="stg-row__m">بتتغير من لينك بيتبعت على إيميلك</div>
            </div>
            <a className="btn btn--sm" href="/forgot">
              غيّرها
            </a>
          </div>
          <div className="stg-row">
            <div>
              <div className="stg-row__t">الأجهزة اللي داخلة</div>
              <div className="stg-row__m">بنحفظش سجل الأجهزة لسه</div>
            </div>
          </div>
          <div className="stg-row">
            <div>
              <div className="stg-row__t">حذف الحساب</div>
              <div className="stg-row__m">بيمسح تقدّمك وشاراتك نهائي — الحذف بيتم بطلب من الفريق</div>
            </div>
          </div>
        </section>
      </div>

      <div className="stg-foot">
        <span className="stg-foot__note">
          التعديلات بتتحفظ لما تضغط تم
          {state.error ? ` — ${state.error}` : state.ok ? " — اتحفظ" : ""}
        </span>
        <button className="btn btn--primary" type="submit" disabled={pending}>
          {pending ? "بنحفظ..." : "تم"}
        </button>
      </div>
    </form>
  );
}
