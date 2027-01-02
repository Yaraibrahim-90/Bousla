import Link from "next/link";
import { requireAdmin } from "@/lib/data";
import { ar, countAr, nouns } from "@/lib/format";
import { reviewProjectAction } from "@/app/actions/admin";

type Project = {
  id: string;
  status: string;
  stage_id: string;
  user_id: string;
  submitted_at: string | null;
  file_url: string | null;
  note: string | null;
  review_note: string | null;
};

const HOUR_MS = 60 * 60 * 1000;

function sinceLabel(iso: string | null): string {
  if (!iso) return "";
  const hours = Math.floor((Date.now() - new Date(iso).getTime()) / HOUR_MS);
  if (hours < 1) return "من أقل من ساعة";
  if (hours < 24) return `من ${countAr(hours, nouns.hour)}`;
  return `من ${countAr(Math.floor(hours / 24), nouns.day)}`;
}

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; tab?: string }>;
}) {
  const { id, tab = "all" } = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: projectRows } = await supabase
    .from("projects")
    .select("id, status, stage_id, user_id, submitted_at, file_url, note, review_note")
    .order("submitted_at", { ascending: true });
  const projects = (projectRows ?? []) as Project[];
  const { data: stageRows } = await supabase.from("stages").select("id, ord, name_ar, track_id, project_criteria");
  const stages = (stageRows ?? []) as {
    id: string;
    ord: number;
    name_ar: string;
    track_id: string;
    project_criteria: string[] | null;
  }[];
  const { data: trackRows } = await supabase.from("tracks").select("id, name_ar");
  const tracks = (trackRows ?? []) as { id: string; name_ar: string }[];
  const { data: profileRows } = await supabase.from("profiles").select("id, name, email");
  const profiles = (profileRows ?? []) as { id: string; name: string | null; email: string | null }[];

  const pending = projects.filter((p) => p.status === "pending");
  const counts = { all: pending.length, new: pending.length, waiting: 0 };
  const oldest = pending[0]?.submitted_at ?? null;

  const shown = pending.filter(() => tab === "all" || tab === "new");
  const selected = pending.find((p) => p.id === id) ?? shown[0] ?? null;
  const selectedStage = stages.find((s) => s.id === selected?.stage_id);
  const selectedTrack = tracks.find((t) => t.id === selectedStage?.track_id);
  const selectedProfile = profiles.find((p) => p.id === selected?.user_id);
  const criteria = Array.isArray(selectedStage?.project_criteria) ? selectedStage!.project_criteria : [];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">المراجعات</h1>
        <p className="page-sub">
          {pending.length
            ? `${countAr(pending.length, { one: "مشروع", two: "مشروعين", few: "مشاريع", many: "مشروع" })} مستنية${oldest ? ` · أقدمهم ${sinceLabel(oldest)}` : ""}`
            : "مفيش مشاريع مستنية"}
        </p>
      </div>

      <div className="adm-filters">
        <Link className={`adm-chip${tab === "all" ? " adm-chip--on" : ""}`} href="/admin/reviews">
          كل المراجعات
        </Link>
        <Link className={`adm-chip${tab === "new" ? " adm-chip--on" : ""}`} href="/admin/reviews?tab=new">
          جديد{pending.length ? ` ${ar(pending.length)}` : ""}
        </Link>
        <Link className={`adm-chip${tab === "waiting" ? " adm-chip--on" : ""}`} href="/admin/reviews?tab=waiting">
          مستني
        </Link>
        <span className="adm-chip" style={{ marginInlineStart: "auto" }}>
          الأقدم الأول
        </span>
      </div>

      {shown.length && selected ? (
        <div className="adm-split">
          <div className="adm-list">
            {shown.map((row) => {
              const stage = stages.find((s) => s.id === row.stage_id);
              const track = tracks.find((t) => t.id === stage?.track_id);
              const profile = profiles.find((p) => p.id === row.user_id);
              const on = row.id === selected.id;
              return (
                <Link
                  className={`adm-row${on ? " adm-row--on" : ""}`}
                  key={row.id}
                  href={`/admin/reviews?id=${row.id}${tab !== "all" ? `&tab=${tab}` : ""}`}
                >
                  <span className="adm-ava adm-ava--review">{(profile?.name ?? "ط").slice(0, 1)}</span>
                  <div className="adm-row__body">
                    <div className="adm-row__title">{profile?.name || profile?.email || "طالب"}</div>
                    <div className="adm-row__meta">
                      {track && stage ? `${track.name_ar} · المرحلة ${ar(stage.ord)}` : "مرحلة مش معروفة"}
                      {row.submitted_at ? ` · اتسلم ${sinceLabel(row.submitted_at)}` : ""}
                    </div>
                  </div>
                  <span className={`adm-pill adm-pill--${row.status === "pending" ? "review" : "idle"}`}>
                    {row.status === "pending" ? "جديد" : row.status === "approved" ? "اتقبل" : row.status === "changes" ? "تعديل" : "مرفوض"}
                  </span>
                </Link>
              );
            })}
          </div>

          <section className="me-card adm-detail">
            <div className="adm-detail__head">
              <span className="adm-ava adm-ava--review">{(selectedProfile?.name ?? "ط").slice(0, 1)}</span>
              <div className="adm-row__body">
                <div className="adm-row__title">{selectedProfile?.name || selectedProfile?.email || "طالب"}</div>
                <div className="adm-row__meta">
                  {selectedTrack && selectedStage
                    ? `${selectedTrack.name_ar} · المرحلة ${ar(selectedStage.ord)}: ${selectedStage.name_ar}`
                    : "مرحلة مش معروفة"}
                  {selected.submitted_at ? ` · اتسلم ${sinceLabel(selected.submitted_at)}` : ""}
                </div>
              </div>
              <span className="adm-pill adm-pill--review">مستني مراجعة</span>
            </div>

            <div className="adm-drop">
              <div className="adm-drop__title">الملف اللي سلمته</div>
              {selected.file_url ? (
                <a className="adm-drop__link" href={selected.file_url} target="_blank" rel="noreferrer" dir="ltr">
                  {selected.file_url}
                </a>
              ) : (
                <div className="adm-drop__link">مفيش لينك</div>
              )}
              {selected.note ? <p className="adm-drop__note">{selected.note}</p> : null}
            </div>

            <div className="adm-check">
              <div className="adm-check__title">الشيك</div>
              {criteria.length ? (
                criteria.map((item) => (
                  <div className="adm-check__row" key={item}>
                    <span className="adm-check__mark">؟</span>
                    <span>{item}</span>
                  </div>
                ))
              ) : (
                <p className="me-empty">المرحلة دي مش معرفة فيها معايير للمشروع.</p>
              )}
            </div>

            <form action={reviewProjectAction} className="adm-review-form">
              <input type="hidden" name="projectId" value={selected.id} />
              <input className="adm-search" name="review_note" placeholder="سطر توضيح للطالب (اختياري)…" />
              <div className="adm-review-form__actions">
                <button className="btn btn--primary" name="decision" value="approve" type="submit">
                  موافقة
                </button>
                <button className="btn btn--ghost" name="decision" value="changes" type="submit">
                  طلب تعديل
                </button>
                <button className="btn btn--ghost" name="decision" value="reject" type="submit">
                  رفض
                </button>
              </div>
            </form>
            <p className="me-empty">
              لو رفضت: تختار سبب جاهز + سطر توضيح، والطالب بيقدر يسلم تاني.
            </p>
          </section>
        </div>
      ) : (
        <p className="me-empty">
          مفيش مشاريع مستنية مراجعة دلوقتي. أول ما طالب يسلّم مشروع، هيظهر هنا بملفه والشيك بتاعه.
        </p>
      )}
    </div>
  );
}
