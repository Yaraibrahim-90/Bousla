import Link from "next/link";
import { getFields, getStages, getTrackStats, requireAdmin } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";

export default async function AdminTracksPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; created?: string; deleted?: string; error?: string; filter?: string }>;
}) {
  const query = await searchParams;
  const { supabase } = await requireAdmin();

  const [fields, { data: trackRows }] = await Promise.all([
    getFields(supabase),
    supabase.from("tracks").select("*").order("sort", { ascending: true }),
  ]);
  const tracks = (trackRows as
    | { id: string; name_ar: string; slug: string; field_id: string; summary_ar: string | null; is_published: boolean; sort: number; color: string | null }[]
    | null) ?? [];

  const stagesByTrack = new Map<string, Awaited<ReturnType<typeof getStages>>>();
  const statsByTrack = new Map<string, { sourceCount: number; minutes: number }>();
  const [allStages, allStats] = await Promise.all([
    Promise.all(tracks.map((track) => getStages(supabase, track.id))),
    Promise.all(tracks.map((track) => getTrackStats(supabase, track.id))),
  ]);
  tracks.forEach((track, index) => {
    stagesByTrack.set(track.id, allStages[index]);
    statsByTrack.set(track.id, { sourceCount: allStats[index].sourceCount, minutes: allStats[index].minutes });
  });

  const published = tracks.filter((t) => t.is_published).length;
  const drafts = tracks.length - published;
  const filter = query.filter ?? "all";
  const shown = tracks.filter((t) => (filter === "published" ? t.is_published : filter === "draft" ? !t.is_published : true));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">المسارات</h1>
        <p className="page-sub">
          {[
            countAr(tracks.length, nouns.track),
            published ? `${ar(published)} منشورة` : "",
            drafts ? `${ar(drafts)} مسودة` : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      {query.deleted ? <div className="notice-strip"><span>اتمسح.</span></div> : null}
      {query.saved || query.created ? <div className="notice-strip"><span>اتحفظ.</span></div> : null}
      {query.error ? <div className="notice-strip"><span>{query.error}</span></div> : null}

      <div className="adm-bar">
        <Link className="btn btn--primary btn--sm" href="/admin/tracks/new">+ مسار جديد</Link>
        <Link className={`pill${filter === "all" ? " pill--on" : ""}`} href="/admin/tracks">{`الكل ${ar(tracks.length)}`}</Link>
        <Link className={`pill${filter === "published" ? " pill--on" : ""}`} href="/admin/tracks?filter=published">{`منشورة ${ar(published)}`}</Link>
        {drafts ? (
          <Link className={`pill${filter === "draft" ? " pill--on" : ""}`} href="/admin/tracks?filter=draft">{`مسودة ${ar(drafts)}`}</Link>
        ) : null}
        <span className="tiny muted">اسحب لتغيير الترتيب</span>
      </div>

      <div className="adm-list">
        {shown.map((track) => {
          const stages = stagesByTrack.get(track.id) ?? [];
          const stats = statsByTrack.get(track.id);
          const field = fields.find((f) => f.id === track.field_id);
          return (
            <div className="adm-row" key={track.id}>
              <span className="adm-row__icon" aria-hidden="true">
                {field?.icon ? <img src={field.icon} alt="" width={22} height={22} /> : <span className="adm-row__glyph">◆</span>}
              </span>
              <span className="adm-row__num">{ar(track.sort || 0)}</span>
              <div className="adm-row__copy">
                <h2 className="adm-row__title">
                  {track.color ? (
                    <span
                      aria-hidden="true"
                      style={{ width: 10, height: 10, borderRadius: 3, background: track.color, border: "1px solid #33200f", display: "inline-block", marginInlineEnd: 6 }}
                    />
                  ) : null}
                  {track.name_ar}
                </h2>
                <p className="adm-row__sub" dir="ltr">{track.slug}</p>
                <p className="adm-row__meta">
                  {`${countAr(stages.length, nouns.stage)} · ${countAr(stats?.sourceCount ?? 0, nouns.source)} · ${countAr(Math.round((stats?.minutes ?? 0) / 60), nouns.hour)}`}
                </p>
              </div>
              <span className={`pill pill--sm${track.is_published ? " pill--teal" : " pill--dashed"}`}>
                {track.is_published ? "منشور" : "مسودة"}
              </span>
              <div className="adm-row__actions">
                <Link className="btn btn--sm" href={`/admin/tracks/${track.id}/stages`}>المراحل</Link>
                <Link className="btn btn--sm" href={`/admin/tracks/${track.id}`}>تعديل</Link>
                <Link className="btn btn--sm" href={`/app/track?track=${track.slug}`}>معاينة</Link>
              </div>
            </div>
          );
        })}
        {shown.length === 0 ? <p className="me-empty">مفيش مسارات في الفلتر دا.</p> : null}
      </div>

    </div>
  );
}
