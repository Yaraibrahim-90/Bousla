import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import ShareBox from "@/components/ShareBox";
import { Avatar } from "@/lib/avatars";
import { supabaseServer } from "@/lib/supabase/server";
import type { Challenge, Member } from "@/lib/challenges";

export default async function Share({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: c } = await sb.from("challenges").select("*").eq("id", id).maybeSingle();
  if (!c) notFound();
  const ch = c as Challenge;
  const { data: ms } = await sb.from("challenge_members").select("*").eq("challenge_id", id).order("joined_at");
  return (
    <>
      <div className="row"><BackButton href={`/challenge/${id}`} /><h1 style={{ fontSize: 22 }}>التحدي اتعمل</h1></div>
      <div className="card card-selected" style={{ textAlign: "center", padding: 18 }}>
        <b style={{ fontSize: 20 }}>{ch.name}</b>
        <div className="muted" style={{ fontSize: 13 }}>{ch.kind === "stage" ? "تحدي مرحلة" : ch.mode === "together" ? "تحدي حر · مع بعض" : "تحدي حر · ضد بعض"}</div>
      </div>
      <b>ابعت الدعوة لصحابك</b>
      <ShareBox path={`/c/${ch.code}`} text={`${ch.name}: تعالى اتحداني على بوصلة`} />
      <b>المشتركين</b>
      {((ms ?? []) as Member[]).map((m) => (
        <div key={m.user_id} className="card" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px" }}><Avatar k={m.avatar} size={36} /><b style={{ flex: 1 }}>{m.name || "—"}</b><span style={{ fontSize: 12, color: "var(--teal)", fontWeight: 800 }}>منضم</span></div>
      ))}
      <div className="card card-dashed" style={{ textAlign: "center", color: "var(--muted)", fontSize: 14 }}>مستني صحابك يدخلوا</div>
      <span className="muted" style={{ fontSize: 12 }}>كل واحد يدخل بيختار مصادره ووقته بنفسه، والترتيب بيبان لما حد ينضم.</span>
      <div className="spacer" />
      <Link href={`/challenge/${id}`} className="btn btn-ghost">افتح لوحة التحدي</Link>
    </>
  );
}
