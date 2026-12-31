import { getStudentNotifications } from "@/lib/notifications";
import { requireUser } from "@/lib/data";
import { ar } from "@/lib/format";
import { MarkSeen } from "./seen";

function whenLabel(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("ar-EG", {
    timeZone: "Africa/Cairo",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function StudentNotificationsPage() {
  const { supabase, user } = await requireUser();
  const rows = await getStudentNotifications(supabase, user.id);

  return (
    <div className="page">
      <MarkSeen />
      <div className="page-head">
        <h1 className="page-title">الإشعارات</h1>
        <p className="page-sub">{rows.length ? `${ar(rows.length)} إشعار` : "مفيش إشعارات لسه"}</p>
      </div>

      <section className="trk-card notif-card">
        <div className="notif-card__head">
          <h2 className="trk-card__label">إشعاراتك</h2>
        </div>
        {rows.length ? (
          <div className="notif-list">
            {rows.map((row) => (
              <article className="notif-row" key={row.id}>
                <div className="notif-row__body">
                  <div className="notif-row__title">{row.title_ar}</div>
                  <p className="notif-row__text">{row.body_ar}</p>
                  <div className="notif-row__when">{whenLabel(row.sent_at)}</div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="trk-card__body">مفيش إشعارات لسه. أول ما يوصلك حاجة من الفريق، هتلاقيها هنا.</p>
        )}
      </section>
    </div>
  );
}
