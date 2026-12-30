import Link from "next/link";
import { createSourceAction, addStageSourceAction, removeStageSourceAction } from "@/app/actions/admin";
import { getStages, getTracks, requireAdmin } from "@/lib/data";
import { ar, countAr, minutesLabel, nouns, SOURCE_TYPE_LABEL, LANG_LABEL } from "@/lib/format";

type SourceRow = {
  id: string;
  title_ar: string;
  type: string;
  lang: string;
  level: string | null;
  url: string | null;
  total_minutes: number | null;
  is_free: boolean;
};

export default async function AdminSourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; stage?: string; saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  const { supabase } = await requireAdmin();
  const tracks = await getTracks(supabase);

  const track = tracks.find((t) => t.id === query.track) ?? tracks[0] ?? null;
  const stages = track ? await getStages(supabase, track.id) : [];
  const stage = stages.find((s) => s.id === query.stage) ?? stages[0] ?? null;

  const { data: linkRows } = stage
    ? await supabase
        .from("stage_sources")
        .select("id, source_id, is_default, sort, source:sources(*)")
        .eq("stage_id", stage.id)
        .order("sort", { ascending: true })
    : { data: [] as unknown[] };
  const links = (linkRows ?? []) as unknown as {
    id: string;
    source_id: string;
    is_default: boolean;
    sort: number | null;
    source: SourceRow | null;
  }[];

  const { data: partRows } = links.length
    ? await supabase
        .from("source_parts")
        .select("source_id")
        .in("source_id", links.map((l) => l.source_id))
    : { data: [] as { source_id: string }[] };
  const partsBySource = ((partRows ?? []) as { source_id: string }[]).reduce<Record<string, number>>((acc, row) => {
    acc[row.source_id] = (acc[row.source_id] ?? 0) + 1;
    return acc;
  }, {});

  const { data: libraryRows } = await supabase
    .from("sources")
    .select("*")
    .order("title_ar", { ascending: true })
    .limit(60);
  const library = ((libraryRows ?? []) as SourceRow[]).filter(
    (row) => !links.some((link) => link.source_id === row.id),
  );

  const { data: pendingRows } = await supabase
    .from("projects")
    .select("id, stage_id, submitted_at, user_id")
    .eq("status", "pending")
    .order("submitted_at", { ascending: false })
    .limit(5);
  const pending = (pendingRows ?? []) as { id: string; stage_id: string; submitted_at: string | null; user_id: string }[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">لوحة الأدمن</h1>
        <p className="page-sub">المسارات · المراحل · المصادر · المراجعات</p>
      </div>

      {query.saved ? <div className="notice-strip"><span>اتحفظ.</span></div> : null}
      {query.error ? <div className="notice-strip"><span>{query.error}</span></div> : null}

      <div className="adm">
        <div className="adm__side">
          <section className="trk-card">
            <h2 className="trk-card__label">ضيف مصدر جديد</h2>
            {stage ? (
              <form action={createSourceAction} className="adm-form">
                <input type="hidden" name="stage_id" value={stage.id} />
                <label className="adm-form__row">
                  <span>النوع</span>
                  <select className="select" name="type" defaultValue="video_playlist">
                    {Object.entries(SOURCE_TYPE_LABEL).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
                <label className="adm-form__row">
                  <span>اللغة</span>
                  <select className="select" name="lang" defaultValue="ar">
                    <option value="ar">عربي</option>
                    <option value="en">إنجليزي</option>
                  </select>
                </label>
                <label className="adm-form__row">
                  <span>الاسم</span>
                  <input className="input" name="title_ar" required placeholder="مثال: كورس تنظيف البيانات" />
                </label>
                <label className="adm-form__row">
                  <span>اللينك أو ملف PDF</span>
                  <input className="input" name="url" dir="ltr" placeholder="https://..." />
                </label>
                <label className="adm-form__row">
                  <span>الدقايق</span>
                  <input className="input" name="total_minutes" type="number" min="0" placeholder="٦٠" />
                </label>
                <label className="adm-form__row">
                  <span>الأجزاء (كل سطر: اسم الجزء | الدقايق)</span>
                  <textarea className="textarea" name="parts" rows={3} placeholder="الجزء ١ | ١٢" />
                </label>
                <button className="btn btn--primary btn--block" type="submit">أضف المصدر</button>
              </form>
            ) : (
              <p className="me-empty">اختار مسار ومرحلة الأول.</p>
            )}
          </section>

          {pending.length ? (
            <section className="trk-card">
              <h2 className="trk-card__label">{`مستني مراجعة (${ar(pending.length)})`}</h2>
              <div className="me-feed">
                {pending.map((row) => (
                  <div className="me-feed__row" key={row.id}>
                    <span className="me-feed__title">{stages.find((s) => s.id === row.stage_id)?.name_ar ?? "مشروع"}</span>
                    <Link className="btn btn--sm" href={`/admin/reviews/${row.id}`}>راجع</Link>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <div className="adm__main">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">
                {track && stage ? `مصادر ${track.name_ar} — ${stage.name_ar}` : "مصادر المرحلة"}
              </h2>
              <div className="row" style={{ gap: 6 }}>
                {stages.map((s) => (
                  <Link
                    key={s.id}
                    className={`pill pill--sm${s.id === stage?.id ? " pill--on" : ""}`}
                    href={`/admin/sources?track=${track?.id ?? ""}&stage=${s.id}`}
                  >
                    {`م${ar(s.ord)}`}
                  </Link>
                ))}
              </div>
            </div>

            {links.length ? (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>المصدر</th>
                    <th>النوع</th>
                    <th>الأجزاء</th>
                    <th>الحالة</th>
                    <th>تعديل</th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((link) => (
                    <tr key={link.id}>
                      <td>{link.source?.title_ar ?? "—"}</td>
                      <td>{link.source ? SOURCE_TYPE_LABEL[link.source.type] ?? link.source.type : "—"}</td>
                      <td>{partsBySource[link.source_id] ? ar(partsBySource[link.source_id]) : "—"}</td>
                      <td>{link.is_default ? "افتراضي" : "مرتبط"}</td>
                      <td>
                        <form action={removeStageSourceAction}>
                          <input type="hidden" name="stage_id" value={stage?.id ?? ""} />
                          <input type="hidden" name="link_id" value={link.id} />
                          <button className="btn btn--sm" type="submit">شيل</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="me-empty">مفيش مصادر مربوطة بالمرحلة دي لسه.</p>
            )}
          </section>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">ضيف مصدر من المكتبة</h2>
            </div>
            {library.length && stage ? (
              <form action={addStageSourceAction} className="adm-form adm-form--inline">
                <input type="hidden" name="stage_id" value={stage.id} />
                <select className="select" name="source_id" defaultValue={library[0].id}>
                  {library.map((row) => (
                    <option key={row.id} value={row.id}>
                      {`${row.title_ar} — ${SOURCE_TYPE_LABEL[row.type] ?? row.type} · ${LANG_LABEL[row.lang] ?? row.lang}`}
                    </option>
                  ))}
                </select>
                <button className="btn" type="submit">اربط</button>
              </form>
            ) : (
              <p className="me-empty">مفيش مصادر تانية في المكتبة.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
