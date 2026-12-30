import Link from "next/link";
import { NewChallengeForm } from "./NewChallengeForm";
import { requireUser } from "@/lib/data";


export default async function NewChallengePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { supabase } = await requireUser();
  const { data: trackRows } = await supabase.from("tracks").select("id, name_ar").order("sort", { ascending: true }).limit(8);
  const tracks = (trackRows ?? []) as { id: string; name_ar: string }[];

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">تحدي جديد</h1>
        <p className="page-sub">انت اللي بتحدد المهمة والوقت والقواعد</p>
      </div>

      {error ? <div className="notice-strip">مش اتعمل: {decodeURIComponent(error)}</div> : null}

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card">
            <h2 className="trk-card__label">تحدي من رود ماب؟</h2>
            <p className="trk-card__meta">
              لو اخترت مسار، التحدي بيمشي على نفس أيام المسار — كل يوم فيهم بيفضل مفتوح لحد ما تخلصه، والباقي بيستنى.
            </p>
          </section>

          <section className="trk-card">
            <h2 className="trk-card__label">ملحوظة</h2>
            <p className="trk-card__meta">التحدي الحر مش متاح لمصادر تانية — تقدر تعمله على أي حاجة، حتى مراجعة امتحان.</p>
          </section>
        </div>

        <div className="stg">
          <NewChallengeForm tracks={tracks} />
        </div>
      </div>
    </div>
  );
}
