import { requireAdmin } from "@/lib/data";
import { ar, countAr, nouns, weekdayName } from "@/lib/format";

const DAY_MS = 24 * 60 * 60 * 1000;

export default async function AdminStatsPage() {
  const { supabase } = await requireAdmin();

  const { data: profileRows } = await supabase.from("profiles").select("id, role, field_id, created_at");
  const profiles = (profileRows ?? []) as { id: string; role: string; field_id: string | null; created_at: string | null }[];
  const students = profiles.filter((p) => p.role !== "admin");

  const { data: enrollRows } = await supabase.from("enrollments").select("id, user_id");
  const enrollments = (enrollRows ?? []) as { id: string; user_id: string }[];

  const { data: progressRows } = await supabase.from("stage_progress").select("enrollment_id, status");
  const progress = (progressRows ?? []) as { enrollment_id: string; status: string }[];

  const { data: projectRows } = await supabase.from("projects").select("id, status");
  const projects = (projectRows ?? []) as { id: string; status: string }[];

  const { data: viewRows } = await supabase
    .from("page_views")
    .select("visitor_id, session_id, path, created_at")
    .order("created_at", { ascending: false })
    .limit(20000);
  const views = (viewRows ?? []) as { visitor_id: string; session_id: string; path: string; created_at: string }[];
  const cairoDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const todayKey = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const weekStart = Date.now() - 7 * DAY_MS;
  const viewsToday = views.filter((v) => cairoDay(v.created_at) === todayKey);
  const viewsWeek = views.filter((v) => new Date(v.created_at).getTime() >= weekStart);
  const visitorsToday = new Set(viewsToday.map((v) => v.visitor_id)).size;
  const visitorsWeek = new Set(viewsWeek.map((v) => v.visitor_id)).size;
  const visitorsAll = new Set(views.map((v) => v.visitor_id)).size;
  const sessionsByVisitor = new Map<string, Set<string>>();
  for (const view of views) {
    const set = sessionsByVisitor.get(view.visitor_id) ?? new Set<string>();
    set.add(view.session_id);
    sessionsByVisitor.set(view.visitor_id, set);
  }
  const cameBack = [...sessionsByVisitor.values()].filter((set) => set.size > 1).length;

  const signedUp = students.length;
  const choseField = students.filter((s) => s.field_id).length;
  const startedStage = enrollments.length;
  const finishedStage = progress.filter((p) => p.status === "done").length;
  const submittedProject = projects.length;

  const now = Date.now();
  const days: { key: string; date: Date; count: number }[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(now - i * DAY_MS);
    const key = date.toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
    const count = students.filter(
      (student) =>
        student.created_at &&
        new Date(student.created_at).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }) === key,
    ).length;
    days.push({ key, date, count });
  }
  const maxDay = days.reduce((best, day) => (day.count > best.count ? day : best), days[0]);
  const minDay = days.reduce((worst, day) => (day.count < worst.count ? day : worst), days[0]);
  const maxCount = Math.max(1, ...days.map((d) => d.count));

  const funnel = [
    { label: "دخلوا التطبيق", value: visitorsAll },
    { label: "سجل", value: signedUp },
    { label: "اختار مجال", value: choseField },
    { label: "بدأ أول مرحلة", value: startedStage },
    { label: "خلص مرحلة", value: finishedStage },
    { label: "سلّم مشروع", value: submittedProject },
  ];
  const top = Math.max(1, ...funnel.map((row) => row.value));

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">الإحصائيات</h1>
        <p className="page-sub">آخر ٧ أيام · من الداتا مباشرة</p>
      </div>

      <div className="adm-ov">
        <div className="me-stat">
          <span className="me-stat__num">{signedUp ? ar(signedUp) : "لسه"}</span>
          <span className="me-stat__label">سجلوا</span>
        </div>
        <div className="me-stat">
          <span className="me-stat__num">{cameBack ? ar(cameBack) : "لسه"}</span>
          <span className="me-stat__label">فتحوا التطبيق تاني</span>
        </div>
        <div className="me-stat">
          <span className="me-stat__num">{startedStage ? ar(startedStage) : "لسه"}</span>
          <span className="me-stat__label">بدأوا أول مرحلة</span>
        </div>
        <div className="me-stat">
          <span className="me-stat__num">{submittedProject ? ar(submittedProject) : "لسه"}</span>
          <span className="me-stat__label">سلموا مشروع</span>
        </div>
      </div>

      <div className="adm adm--stats">
        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">من التسجيل لأول مشروع</h2>
          </div>
          <div className="adm-funnel">
            {funnel.map((row) => (
              <div className="adm-funnel__row" key={row.label}>
                <span className="adm-funnel__label">{row.label}</span>
                <span className="adm-funnel__bar">
                  <i style={{ width: `${Math.round((row.value / top) * 100)}%` }} />
                </span>
                <span className="adm-funnel__value">{row.value ? ar(row.value) : "لسه"}</span>
              </div>
            ))}
          </div>
          <p className="me-empty">
            {visitorsAll && signedUp > visitorsAll
              ? "تتبع الزيارات بدأ النهاردة، فالخطوة الأولى بتتحسب من أول ما اتسجلت — التسجيلات اللي قبل كده مش معاها زيارات. "
              : ""}
            {signedUp > startedStage
              ? `أكبر تسريب بين «سجل» و«بدأ أول مرحلة» — ${countAr(signedUp - startedStage, nouns.student)} سجلوا ومبدأوش.`
              : "مفيش تسريب لحد دلوقتي — كل اللي سجلوا بدأوا."}
          </p>
        </section>

        <section className="me-card">
          <div className="me-card__head">
            <h2 className="me-card__title">تسجيل جديد كل يوم</h2>
          </div>
          <div className="me-chart">
            {days.map((day) => (
              <div className="me-chart__col" key={day.key}>
                <span
                  className={`me-chart__bar${day.count === maxDay.count && maxDay.count > 0 ? " me-chart__bar--on" : ""}`}
                  style={{ height: day.count ? `${Math.max(8, Math.round((day.count / maxCount) * 90))}%` : "0%" }}
                />
                <span className="me-chart__day">{weekdayName(day.date)}</span>
              </div>
            ))}
          </div>
          <p className="me-empty">
            {maxDay.count
              ? maxDay.count === minDay.count
                ? `التسجيل متوزع على ${countAr(days.filter((d) => d.count > 0).length, nouns.day)} بـ${ar(maxDay.count)} في كل يوم.`
                : `أعلى يوم ${weekdayName(maxDay.date)} بـ${ar(maxDay.count)}، وباقي الأيام ${minDay.count ? `أقلها ${weekdayName(minDay.date)} بـ${ar(minDay.count)}` : "مفيش فيها تسجيل"}.`
              : "مفيش تسجيلات في آخر ٧ أيام."}
          </p>
        </section>
      </div>

      <section className="me-card" style={{ marginTop: 12 }}>
        <div className="me-card__head">
          <h2 className="me-card__title">الزوار</h2>
        </div>
        <div className="adm-ov">
          <div className="me-stat">
            <span className="me-stat__num">{visitorsToday ? ar(visitorsToday) : "لسه"}</span>
            <span className="me-stat__label">زوار النهاردة</span>
          </div>
          <div className="me-stat">
            <span className="me-stat__num">{visitorsWeek ? ar(visitorsWeek) : "لسه"}</span>
            <span className="me-stat__label">زوار آخر ٧ أيام</span>
          </div>
          <div className="me-stat">
            <span className="me-stat__num">{visitorsAll ? ar(visitorsAll) : "لسه"}</span>
            <span className="me-stat__label">زوار فريدين من الأول</span>
          </div>
        </div>
        <p className="me-empty">
          {views.length
            ? `اتسجلت ${countAr(views.length, { one: "زيارة", two: "زيارتين", few: "زيارات", many: "زيارة" })} من ${ar(visitorsAll)} زائر — الزيارة بتتسجل من السيرفر بمعرّف عشوائي، من غير أي بيانات شخصية.`
            : "لسه مفيش زيارات متسجلة — أول ما حد يفتح التطبيق هتظهر هنا."}
        </p>
      </section>
    </div>
  );
}
