import { redirect } from "next/navigation";
import TabBar from "@/components/TabBar";
import { hasSupabaseEnv, supabaseServer } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!hasSupabaseEnv()) {
    return (
      <div className="screen"><div className="screen-body" style={{ padding: 24 }}>
        <h1 style={{ fontSize: 24 }}>ناقص إعداد Supabase</h1>
        <p className="muted">اعملي ملف <code>.env.local</code> وحطي فيه NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY (شوفي README)، وبعدين أعيدي تشغيل npm run dev.</p>
      </div></div>
    );
  }
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  return (
    <div className="screen">
      <div className="screen-body" style={{ paddingBottom: 0 }}>{children}</div>
      <TabBar />
    </div>
  );
}
