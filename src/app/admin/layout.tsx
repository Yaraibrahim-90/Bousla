import { AdminSidebar } from "@/components/AdminSidebar";
import { requireAdmin } from "@/lib/data";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await requireAdmin();
  const { data: pending } = await supabase.from("projects").select("id").eq("status", "pending");

  return (
    <div className="shell">
      <AdminSidebar email={profile.email ?? ""} pendingReviews={(pending ?? []).length} />
      <main className="shell__main">
        <div className="topbar">
          <form action="/admin/tracks" className="topbar__form">
            <input className="topbar__search" name="q" placeholder="ابحث عن مصدر أو مسار..." aria-label="بحث" />
          </form>
          <button className="round-btn round-btn--info" type="button" aria-label="معلومات" />
          <button className="round-btn round-btn--bell" type="button" aria-label="التنبيهات" />
        </div>
        {children}
      </main>
    </div>
  );
}
