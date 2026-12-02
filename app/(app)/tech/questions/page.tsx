import Quiz, { type Q } from "@/components/Quiz";
import { supabaseServer } from "@/lib/supabase/server";

export default async function Page() {
  const sb = await supabaseServer();
  const [{ data: qs }, { data: os }] = await Promise.all([
    sb.from("quiz_questions").select("id,text,position").eq("active", true).order("position"),
    sb.from("quiz_options").select("id,question_id,text,position").order("position"),
  ]);
  const questions: Q[] = (qs ?? []).map((q) => ({ id: q.id, text: q.text, options: (os ?? []).filter((o) => o.question_id === q.id).map((o) => ({ id: o.id, text: o.text })) })).filter((q) => q.options.length >= 2);
  if (!questions.length) return <div className="card card-dashed">الأسئلة لسه ما اتجهزتش. جرّب بعدين.</div>;
  return <Quiz questions={questions} />;
}
