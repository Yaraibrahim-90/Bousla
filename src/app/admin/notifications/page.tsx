import { requireAdmin } from "@/lib/data";
import { sendNotificationAction } from "@/app/actions/admin";
import { ar, countAr, dateLabel, nouns } from "@/lib/format";

const AUDIENCES = [
  { key: "all", label: "كل الطلاب" },
  { key: "track", label: "مسار معين" },
  { key: "stage", label: "مرحلة معينة" },
  { key: "idle", label: "اللي وقفين" },
];

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string; audience?: string; track?: string; stage?: string }>;
}) {
  const { sent, error, audience = "all", track = "", stage = "" } = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: profileRows } = await supabase.from("profiles").select("id, role");
  const students = ((profileRows ?? []) as { id: string; role: string }[]).filter((p) => p.role !== "admin");

  const { data: trackRows } = await supabase.from("tracks").select("id, name_ar").order("sort", { ascending: true });
  const tracks = (trackRows ?? []) as { id: string; name_ar: string }[];

  const { data: stageRows } = await supabase.from("stages").select("id, ord, name_ar, track_id").order("ord", { ascending: true });
  const stages = (stageRows ?? []) as { id: string; ord: number; name_ar: string; track_id: string }[];

  const { data: enrollRows } = await supabase.from("enrollments").select("user_id, track_id, current_stage_id");
  const enrollments = (enrollRows ?? []) as { user_id: string; track_id: string; current_stage_id: string | null }[];

  const { data: taskRows } = await supabase.from("day_tasks").select("enrollment_id, done_at").limit(4000);
  const tasks = (taskRows ?? []) as { enrollment_id: string; done_at: string | null }[];

  const { data: notificationRows, error: tableError } = await supabase
    .from("notifications")
    .select("id, title_ar, body_ar, audience, sent_at")
    .order("sent_at", { ascending: false })
    .limit(20);
  const notifications = (notificationRows ?? []) as { id: string; title_ar: string; body_ar: string; audience: string; sent_at: string | null }[];

  const counts = {
    all: students.length,
    track: track ? enrollments.filter((e) => e.track_id === track).length : 0,
    stage: stage ? enrollments.filter((e) => e.current_stage_id === stage).length : 0,
    idle: students.filter((student) => {
      const enrollment = enrollments.find((e) => e.user_id === student.id);
      if (!enrollment) return false;
      return tasks.filter((t) => t.done_at).length === 0;
    }).length,
  };
  const chosenTrack = tracks.find((t) => t.id === track) ?? null;
  const chosenStage = stages.find((s) => s.id === stage) ?? null;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">الإشعارات</h1>
        <p className="page-sub">
          {notifications.length
            ? countAr(notifications.length, { one: "إشعار", two: "إشعارين", few: "إشعارات", many: "إشعار" })
            : "مفيش إشعارات مبعوتة"}
        </p>
      </div>

      {sent ? <div className="adm-banner">الإشعار اتبعت.</div> : null}
      {error ? <div className="adm-banner">{error === "1" ? "اكتب عنوان ورسالة." : error}</div> : null}

      <div className="adm adm--stats">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">شكلها عند الطالب</h2>
          </div>
          <div className="adm-preview">
            <div className="adm-preview__title">بوصلة · دلوقتي</div>
            <div className="adm-preview__body">المرحلة الجديدة نزلت</div>
            <div className="adm-preview__text">مرحلة «تنظيف البيانات» بقت متاحة في مسار تحليل البيانات. ادخل كمل من مكانك.</div>
          </div>

          <div className="me-card__head" style={{ marginTop: 14 }}>
            <h2 className="me-card__title">قبل ما تبعث</h2>
          </div>
          <ul className="adm-checklist adm-checklist--teal">
            <li>مفيش إشعار زيها في آخر ٢٤ ساعة.</li>
            <li>الرابط اللي فيها شغال.</li>
          </ul>
          <p className="me-empty">الإشعار بيوصل جوه التطبيق بس — مفيش واتساب ولا إيميل.</p>
        </section>

        <section className="me-card">
          <form action={sendNotificationAction} className="adm-form">
            <div className="adm-form__row">
              <span>لمين؟</span>
              <div className="adm-filters" style={{ margin: "4px 0 0" }}>
                {AUDIENCES.map((item) => (
                  <label className={`adm-chip${audience === item.key ? " adm-chip--on" : ""}`} key={item.key}>
                    <input type="radio" name="audience" value={item.key} defaultChecked={audience === item.key} style={{ marginInlineEnd: 4 }} />
                    {item.label}
                    {item.key === "all" && students.length ? ` ${ar(students.length)}` : ""}
                    {item.key === "track" && counts.track ? ` ${ar(counts.track)}` : ""}
                    {item.key === "stage" && counts.stage ? ` ${ar(counts.stage)}` : ""}
                    {item.key === "idle" && counts.idle ? ` ${ar(counts.idle)}` : ""}
                  </label>
                ))}
              </div>
            </div>

            <label className="adm-form__row">
              <span>المسار (لو اخترت مسار معين أو مرحلة)</span>
              <select className="select" name="track_id" defaultValue={track}>
                <option value="">اختار مسار</option>
                {tracks.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name_ar}
                  </option>
                ))}
              </select>
            </label>

            <label className="adm-form__row">
              <span>المرحلة (لو اخترت مرحلة معينة)</span>
              <select className="select" name="stage_id" defaultValue={stage}>
                <option value="">اختار مرحلة</option>
                {stages.map((item) => (
                  <option key={item.id} value={item.id}>
                    المرحلة {ar(item.ord)}: {item.name_ar}
                  </option>
                ))}
              </select>
            </label>

            <label className="adm-form__row">
              <span>العنوان</span>
              <input className="input" name="title" required />
            </label>

            <label className="adm-form__row">
              <span>الرسالة</span>
              <textarea className="input" name="body" rows={3} required />
            </label>

            <p className="me-empty">
              {audience === "all"
                ? `هيوصل لـ${countAr(counts.all, nouns.student)}.`
                : audience === "track"
                  ? chosenTrack
                    ? `هيوصل لـ${countAr(counts.track, nouns.student)} في مسار «${chosenTrack.name_ar}».`
                    : "اختار المسار الأول."
                  : audience === "stage"
                    ? chosenStage
                      ? `هيوصل لـ${countAr(counts.stage, nouns.student)} واصلين «${chosenStage.name_ar}».`
                      : "اختار المرحلة الأول."
                    : counts.idle
                      ? `هيوصل لـ${countAr(counts.idle, nouns.student)} لسه مابدأوش أي درس.`
                      : "مفيش طالب واقف دلوقتي."}
            </p>

            <div className="adm-form__actions">
              <button className="btn btn--primary" type="submit">
                ابعت
              </button>
            </div>
          </form>

          {tableError ? (
            <p className="me-empty">
              جدول الإشعارات مش موجود في الداتابيز لسه، فالإرسال مش هيشتغل لحد ما يتعمل. الـ SQL بتاعه في التقرير.
            </p>
          ) : null}
        </section>
      </div>

      <section className="me-card" style={{ marginTop: 12 }}>
        <div className="me-card__head">
          <h2 className="me-card__title">اللي بعته قبل كدا</h2>
        </div>
        {notifications.length ? (
          <div className="adm-list">
            {notifications.map((item) => (
              <div className="adm-row adm-row--tight" key={item.id}>
                <span className="adm-pill adm-pill--active">اتبعت</span>
                <div className="adm-row__body">
                  <div className="adm-row__title">{item.title_ar}</div>
                  <div className="adm-row__meta">
                    {item.audience === "all"
                      ? "كل الطلاب"
                      : item.audience === "track"
                        ? "مسار معين"
                        : item.audience === "stage"
                          ? "مرحلة معينة"
                          : "اللي وقفين"}
                    {item.sent_at ? ` · ${dateLabel(item.sent_at)}` : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="me-empty">لسه مبعوتش أي إشعار.</p>
        )}
      </section>
    </div>
  );
}
