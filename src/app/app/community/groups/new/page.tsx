import Link from "next/link";
import { NewGroupForm } from "@/components/NewGroupForm";
import { requireUser } from "@/lib/data";

export default async function NewGroupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { supabase, user } = await requireUser();

  const { data: trackRows } = await supabase.from("tracks").select("id, name_ar").order("name_ar", { ascending: true });
  const tracks = ((trackRows ?? []) as { id: string; name_ar: string }[]).filter((row) => Boolean(row.name_ar));

  const { data: mine } = await supabase.from("profiles").select("id, name").eq("id", user.id).maybeSingle();
  const myName = ((mine as { name: string | null } | null)?.name ?? "").trim() || "أنت";

  const { data: officialRows } = await supabase
    .from("groups")
    .select("id, name_ar")
    .eq("is_official", true)
    .limit(3);
  const official = (officialRows ?? []) as { id: string; name_ar: string }[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">مجموعة جديدة</h1>
        <p className="page-sub">مجموعة على مسار أو على أي حاجة بتذاكروها.</p>
      </div>

      {error ? <div className="notice-strip">مش اتعملت: {decodeURIComponent(error)}</div> : null}

      <div className="gnew-cols">
        <div className="gnew-main">
          <NewGroupForm tracks={tracks} />
        </div>

        <div className="gnew-rail">
          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">الأعضاء</h2>
              <span className="pill pill--sm">١</span>
            </div>
            <div className="squad">
              <span className="squad__avatar" aria-hidden="true">{myName.slice(0, 1)}</span>
              <span className="squad__body">
                <span className="squad__name">
                  {myName}
                  <span className="squad__days">مشرف</span>
                </span>
              </span>
            </div>
            <div className="gnew-rail__action">
              <button className="btn" type="button">دعوة أعضاء</button>
            </div>
          </section>

          <section className="me-card">
            <div className="me-card__head">
              <h2 className="me-card__title">المجموعات الرسمية</h2>
            </div>
            {official.length ? (
              <ul className="gnew-official">
                {official.map((row) => (
                  <li key={row.id}>
                    <Link href={`/app/community/group/${row.id}`}>{row.name_ar}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="me-empty">اتعملت مجموعة رسمية لكل مسار وانت كمان بتقدر تعمل واحدة لصاحبتك.</p>
            )}
          </section>

          <section className="me-card gnew-free">
            <h2 className="me-card__title">من غير مسار؟</h2>
            <p className="me-empty">مجموعة حرة على أي موضوع — مراجعة امتحان، مشروع، أو لغة.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
