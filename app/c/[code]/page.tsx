import Link from "next/link";
import JoinButton from "@/components/JoinButton";
import { Mascot } from "@/components/ui";
import { supabaseServer } from "@/lib/supabase/server";

export default async function Invite({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[a-f0-9]{6,20}$/.test(code)) return <Missing />;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data } = await sb.rpc("challenge_preview", { p_code: code });
  const pv = Array.isArray(data) ? data[0] : null;
  if (!pv) return <Missing />;
  const next = encodeURIComponent(`/c/${code}`);
  return (
    <main className="screen">
      <div className="screen-body" style={{ padding: "24px 20px 28px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center", paddingTop: 20 }}>
          <Mascot size={96} />
          <h1 style={{ fontSize: 28 }}>{pv.owner_name || "صاحبك"} عملّك تحدي</h1>
          <p className="muted" style={{ margin: 0 }}>{pv.name}{pv.stage_name ? ` · ${pv.stage_name}` : ""}</p>
          <span className="muted" style={{ fontSize: 13 }}>{pv.member_count} مشترك لحد دلوقتي</span>
        </div>
        {pv.details ? <div className="card" style={{ fontSize: 14, lineHeight: 1.7 }}>{pv.details}</div> : null}
        <div className="card"><b style={{ fontSize: 14 }}>إزاي بيشتغل</b><p className="muted" style={{ fontSize: 13, lineHeight: 1.8, margin: "4px 0 0" }}>{pv.kind === "stage" ? "لو المرحلة دي في ملفك، هتدخل التحدي على طول. لو لأ، هتختار مصادرك ووقتك الأول. كل واحد بيذاكر من اللي يناسبه، والترتيب بنسبة إنجاز كل واحد من خطته." : "كل يوم بتعلّم إنك عملتها وتكتب اتعلمت إيه. الترتيب بيبان للكل."}</p></div>
        <div className="card"><b style={{ fontSize: 14 }}>اللي بيشوفه صاحبك عنك</b><p className="muted" style={{ fontSize: 13, lineHeight: 1.8, margin: "4px 0 0" }}>النسبة والإنجاز بس. مش وقتك ولا ملاحظاتك الشخصية.</p></div>
        <div className="spacer" />
        {user ? <JoinButton kind="challenge" code={code} label="اقبل التحدي" /> : (
          <>
            <Link href={`/signup?next=${next}`} className="btn">اعمل حساب واقبل التحدي</Link>
            <Link href={`/login?next=${next}`} className="link-btn">عندي حساب</Link>
          </>
        )}
        {user ? <Link href="/home" className="link-btn" style={{ color: "var(--muted)" }}>مش دلوقتي</Link> : null}
      </div>
    </main>
  );
}

function Missing() {
  return <main className="screen"><div className="screen-body" style={{ padding: 24 }}><h1 style={{ fontSize: 24 }}>اللينك ده مش شغال</h1><p className="muted">اطلب من صاحبك يبعتلك لينك جديد.</p><Link href="/" className="btn">الرئيسية</Link></div></main>;
}
