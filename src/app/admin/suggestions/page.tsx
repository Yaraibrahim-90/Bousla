import { requireAdmin } from "@/lib/data";
import { deleteSuggestionAction } from "@/app/actions/admin";
import { shortDateLabel } from "@/lib/format";

export default async function AdminSuggestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; error?: string }>;
}) {
  const { deleted, error: deleteError } = await searchParams;
  const { supabase } = await requireAdmin();
  const base = "id, name_ar, note_ar, status, created_at, user:profiles(name, email)";
  // v12b adds kind/stage_id; fall back to the plain set if that migration has not run yet
  const withKind = await supabase
    .from("field_suggestions")
    .select(`${base}, kind, stage_id`)
    .order("created_at", { ascending: false });
  let raw: unknown[] = (withKind.data ?? []) as unknown[];
  if (withKind.error) {
    const plain = await supabase.from("field_suggestions").select(base).order("created_at", { ascending: false });
    raw = (plain.data ?? []) as unknown[];
  }
  const rows = raw as unknown as {
    id: string;
    name_ar: string;
    note_ar: string | null;
    status: string;
    kind?: string | null;
    stage_id?: string | null;
    created_at: string;
    user: { name: string | null; email: string | null } | { name: string | null; email: string | null }[] | null;
  }[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">الاقتراحات</h1>
        <p className="page-sub">{rows.length ? `${rows.length} اقتراح` : "مفيش اقتراحات لسه"}</p>
      </div>

      {deleted ? <div className="notice-strip">الاقتراح اتحذف.</div> : null}
      {deleteError ? <div className="form-error">مقدرناش نحذف الاقتراح. محتاج صلاحية حذف على الجدول.</div> : null}

      {rows.length ? (
        <div className="adm-list">
          {rows.map((row) => (
            <div className="adm-row" key={row.id}>
              <div className="adm-row__body">
                <div className="adm-row__title">{row.name_ar}</div>
                <div className="adm-row__meta">
                  {[
                    (Array.isArray(row.user) ? row.user[0]?.name || row.user[0]?.email : row.user?.name || row.user?.email) || "طالب",
                    shortDateLabel(row.created_at),
                    row.note_ar ?? "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
              <span className="adm-pill">{row.kind === "source" ? "مصدر" : "مجال"}</span>
              <span className="adm-pill">{row.status === "pending" ? "مستني" : row.status === "approved" ? "اتضاف" : "مرفوض"}</span>
              <form action={deleteSuggestionAction}>
                <input type="hidden" name="id" value={row.id} />
                <button className="btn btn--sm" type="submit">
                  حذف
                </button>
              </form>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-box">
          <p className="empty-box__title">مفيش اقتراحات لسه</p>
          <p className="empty-box__body">أول ما طالب يبعت مجال مش موجود، هتلاقيه هنا.</p>
        </div>
      )}
    </div>
  );
}
