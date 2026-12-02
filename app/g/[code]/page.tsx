import Link from "next/link";
import JoinButton from "@/components/JoinButton";
import { Mascot } from "@/components/ui";
import { supabaseServer } from "@/lib/supabase/server";

export default async function GroupInvite({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const ok = /^[a-f0-9]{6,20}$/.test(code);
  const { data } = ok ? await sb.rpc("group_preview", { p_code: code }) : { data: null };
  const pv = Array.isArray(data) ? data[0] : null;
  if (!pv) return <main className="screen"><div className="screen-body" style={{ padding: 24 }}><h1 style={{ fontSize: 24 }}>اللينك ده مش شغال</h1><p className="muted">اطلب لينك جديد من صاحب المجموعة.</p><Link href="/" className="btn">الرئيسية</Link></div></main>;
  const next = encodeURIComponent(`/g/${code}`);
  return (
    <main className="screen">
      <div className="screen-body" style={{ padding: "24px 20px 28px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center", paddingTop: 20 }}>
          <Mascot size={96} /><h1 style={{ fontSize: 26 }}>اتدعيت لمجموعة {pv.name}</h1>
          <span className="muted" style={{ fontSize: 13 }}>{pv.member_count} عضو</span>
        </div>
        {pv.about ? <div className="card" style={{ fontSize: 14, lineHeight: 1.7 }}>{pv.about}</div> : null}
        <div className="spacer" />
        {user ? <JoinButton kind="group" code={code} label="انضم للمجموعة" /> : (
          <>
            <Link href={`/signup?next=${next}`} className="btn">اعمل حساب وانضم</Link>
            <Link href={`/login?next=${next}`} className="link-btn">عندي حساب</Link>
          </>
        )}
      </div>
    </main>
  );
}
