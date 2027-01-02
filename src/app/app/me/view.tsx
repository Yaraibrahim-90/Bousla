import Link from "next/link";
import { PlanList } from "@/components/PlanList";
import {
  getStages,
  getStageProgress,
  getStageTasks,
  getTrackById,
  getTrackStats,
  getEnrollments,
  getTracks,
} from "@/lib/data";
import { getShell } from "@/lib/shell";
import { PROJECT_STATUS_LABEL, ar, countAr, nouns, shortDateLabel, weekdayName } from "@/lib/format";
import { switchTrackAction } from "@/app/actions/study";

const DAY_MS = 24 * 60 * 60 * 1000;
const cairoDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });

/** plan slices are stored with a generated clock range as their title; show only a real title */
const CLOCK_TITLE = /^\s*من\s*\d+:\d+\s*إلى\s*\d+:\d+\s*$/;
function realTitle(title: string, ord: number): string {
  return CLOCK_TITLE.test(title) ? `الجزء ${ar(ord)}` : title;
}

export async function MeView({
  tab,
  enrollmentId,
  extra,
}: {
  tab: "my" | "marahil" | "taqadum" | "plan" | "progress" | "courses";
  enrollmentId?: string;
  extra?: React.ReactNode;
}) {
  const active = tab;

  /* كورساتي only needs the header and the tabs: no shell, no enrollment, no plan data */
  if (active === "courses") {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">مساري</h1>
          <p className="page-sub">كورساتي</p>
        </div>
        <div className="me-tabs">
          <div className="me-tabs__switcher">
            <Link className="pill" href="/app/me">
              تقدّمي
            </Link>
            <Link className="pill" href="/app/me/plan">
              الخطة
            </Link>
            <span className="pill pill--on">كورساتي</span>
          </div>
          <div className="me-tabs__tracks">
            <Link className="pill pill--dashed" href="/onboarding/known">
              + مسار جديد
            </Link>
          </div>
        </div>
        {extra ? <div style={{ marginTop: 14 }}>{extra}</div> : null}
      </div>
    );
  }

  const { supabase, user, shell } = await getShell();
  const profile = shell.profile;
  const activeEnrollment = shell.enrollment;
  let enrollment = activeEnrollment;
  if (enrollmentId) {
    const mine = await getEnrollments(supabase, user.id);
    const picked = mine.find((row) => row.id === enrollmentId);
    if (picked) enrollment = picked as typeof activeEnrollment;
  }

  if (!enrollment) {
    return (
      <div className="page">
        <div className="page-head">
          <h1 className="page-title">مساري</h1>
          <p className="page-sub">لسه مفيش مسار</p>
        </div>
        <div className="empty-box">
          <p className="empty-box__title">لسه مفيش مسار</p>
          <p className="empty-box__body">اختار مسارك وبعدها هتلاقي هنا كل مراحله وتقدمك.</p>
          <Link className="btn btn--primary" href="/onboarding/field" style={{ marginTop: 14 }}>
            اختار مسارك
          </Link>
        </div>
      </div>
    );
  }

  const [track, allTracks, myEnrollments, myProjectRes] = await Promise.all([
    getTrackById(supabase, enrollment.track_id),
    getTracks(supabase),
    getEnrollments(supabase, user.id),
    supabase
      .from("projects")
      .select("id, stage_id, status, submitted_at, note")
      .eq("user_id", user.id)
      .order("submitted_at", { ascending: false }),
  ]);
  const stages = shell.stages;
  const progress = shell.progress;
  const streak = shell.streak;
  const stats = track ? await getTrackStats(supabase, track.id) : { stageCount: stages.length, sourceCount: 0, minutes: 0 };
  const { data: myProjectRows } = myProjectRes;
  const myProjects = (myProjectRows ?? []) as {
    id: string;
    stage_id: string;
    status: "pending" | "approved" | "rejected";
    submitted_at: string;
    note: string | null;
  }[];
  const stageNameById = new Map(stages.map((row) => [row.id, row.name_ar]));

  const trackBoxes: { id: string; name: string; done: number; stages: number; pct: number; current: string | null }[] = [];
  /* one round trip per track, all of them at once, instead of two per track one after another */
  const boxData = await Promise.all(
    myEnrollments.map(async (row) => {
      if (!row.track) return null;
      const [rowStages, rowProgress] = await Promise.all([
        row.track_id === enrollment.track_id ? Promise.resolve(stages) : getStages(supabase, row.track_id),
        row.id === enrollment.id ? Promise.resolve(progress) : getStageProgress(supabase, row.id),
      ]);
      return { row, name: row.track.name_ar, rowStages, rowProgress };
    }),
  );
  for (const entry of boxData) {
    if (!entry) continue;
    const { row, name, rowStages, rowProgress } = entry;
    const doneCount = rowProgress.filter((p) => p.status === "done").length;
    const currentStage = rowStages.find((stage) => stage.id === row.current_stage_id) ?? rowStages[0] ?? null;
    trackBoxes.push({
      id: row.id,
      name,
      done: doneCount,
      stages: rowStages.length,
      pct: rowStages.length ? Math.round((doneCount / rowStages.length) * 100) : 0,
      current: currentStage ? `المرحلة اللي عليك: ${currentStage.name_ar}` : null,
    });
  }

  const [taskRes, resultRes, projectRes] = await Promise.all([
    supabase
      .from("day_tasks")
      .select("id,stage_id,status,minutes,done_at,title_ar,day_index,scheduled_for")
      .eq("enrollment_id", enrollment.id)
      .order("day_index", { ascending: true }),
    supabase
      .from("task_results")
      .select("id,day_task_id,correct,total,created_at")
      .order("created_at", { ascending: false }),
    supabase.from("projects").select("id,stage_id,status,submitted_at").eq("user_id", user.id),
  ]);
  const { data: taskRows } = taskRes;
  const tasks = (taskRows ?? []) as {
    id: string;
    stage_id: string;
    status: string;
    minutes: number | null;
    done_at: string | null;
    title_ar: string;
    day_index: number;
    scheduled_for: string | null;
  }[];
  const doneTasks = tasks.filter((t) => t.status === "done");
  const doneMinutes = doneTasks.reduce((sum, t) => sum + (t.minutes ?? 0), 0);

  const { data: resultRows } = resultRes;
  const results = (resultRows ?? []) as { id: string; day_task_id: string; correct: number | null; total: number | null; created_at: string }[];
  const answered = results.reduce((sum, r) => sum + (r.total ?? 0), 0);
  const correct = results.reduce((sum, r) => sum + (r.correct ?? 0), 0);

  const { data: projectRows } = projectRes;
  const projects = (projectRows ?? []) as { id: string; stage_id: string; status: string; submitted_at: string | null }[];

  const doneStages = progress.filter((p) => p.status === "done").length;
  const currentStage =
    stages.find((stage) => progress.find((p) => p.stage_id === stage.id)?.status !== "done") ?? null;
  const currentTasks = currentStage ? tasks.filter((t) => t.stage_id === currentStage.id) : [];
  const currentDone = currentTasks.filter((t) => t.status === "done").length;
  const currentLastDay = currentTasks
    .map((t) => t.scheduled_for)
    .filter((k): k is string => Boolean(k))
    .sort()
    .slice(-1)[0] ?? null;
  const currentProject = currentStage ? projects.find((p) => p.stage_id === currentStage.id) ?? null : null;

  const daily = profile?.daily_minutes ?? 30;
  const daysPerWeek = profile?.days_per_week ?? 5;
  const stageDays = currentStage?.est_minutes ? Math.ceil(currentStage.est_minutes / daily) : 0;
  const pct = stages.length ? Math.round((doneStages / stages.length) * 100) : 0;
  const weekMinutes = daily * daysPerWeek;

  const now = Date.now();
  const dayKeys: string[] = [];
  for (let i = 6; i >= 0; i -= 1) dayKeys.push(cairoDay(new Date(now - i * DAY_MS)));
  const perDay = dayKeys.map((key) =>
    doneTasks
      .filter((t) => t.done_at && cairoDay(new Date(t.done_at)) === key)
      .reduce((sum, t) => sum + (t.minutes ?? 0), 0),
  );
  const weekMax = Math.max(...perDay, 0);
  const weekAvg = perDay.some((m) => m > 0) ? Math.round(perDay.reduce((a, b) => a + b, 0) / 7) : 0;
  const recent = doneTasks
    .filter((t) => t.done_at)
    .sort((a, b) => new Date(b.done_at as string).getTime() - new Date(a.done_at as string).getTime())
    .slice(0, 5);

  const otherTracks = allTracks.filter((t) => t.id !== enrollment.track_id);
  const todayKey = cairoDay(new Date());
  const planDays = Array.from(new Set(tasks.map((t) => t.scheduled_for).filter((k): k is string => Boolean(k))))
    .sort()
    .map((key) => {
      const dayTasks = tasks.filter((t) => t.scheduled_for === key);
      return {
        key,
        isToday: key === todayKey,
        minutes: dayTasks.reduce((sum, t) => sum + (t.minutes ?? 0), 0),
        tasks: dayTasks,
      };
    });
  /* مساري: everything the student is studying in one list — tracks and courses together */
  let courseBoxes: {
    id: string;
    title: string;
    days: number;
    done: number;
    pct: number;
    minutes: number;
    href: string;
    current: string | null;
  }[] = [];
  if (active === "taqadum") {
    const { data: enrollRows } = await supabase
      .from("course_enrollments")
      .select("id, course_id, courses(id, title_ar)")
      .eq("user_id", user.id);
    const rows = ((enrollRows ?? []) as unknown) as {
      id: string;
      course_id: string;
      courses: { id: string; title_ar: string } | null;
    }[];
    const ids = rows.map((row) => row.id);
    const { data: taskRows } = ids.length
      ? await supabase
          .from("course_tasks")
          .select("course_enrollment_id, status, minutes, day_index, title_ar")
          .eq("course_enrollment_id", ids[0])
          .in("course_enrollment_id", ids)
          .order("day_index", { ascending: true })
      : { data: [] as { course_enrollment_id: string; status: string; minutes: number | null; day_index: number; title_ar: string | null }[] };
    const courseTasks = ((taskRows ?? []) as unknown) as {
      course_enrollment_id: string;
      status: string;
      minutes: number | null;
      day_index: number;
      title_ar: string | null;
    }[];
    courseBoxes = rows.map((row) => {
      const mine = courseTasks.filter((task) => task.course_enrollment_id === row.id);
      const done = mine.filter((task) => task.status === "done").length;
      const nextDay = mine.find((task) => task.status !== "done") ?? null;
      return {
        id: row.course_id,
        title: row.courses?.title_ar ?? "كورس",
        days: mine.length,
        done,
        pct: mine.length ? Math.round((done / mine.length) * 100) : 0,
        minutes: mine.reduce((sum, task) => sum + (task.minutes ?? 0), 0),
        href: `/app/me/course/${row.course_id}`,
        current: nextDay ? `يوم ${ar(nextDay.day_index)}${nextDay.title_ar ? ` · ${ar(nextDay.title_ar)}` : ""}` : null,
      };
    });
  }

  const planPct = tasks.length ? Math.round((doneTasks.length / tasks.length) * 100) : 0;
  const lastPlanKey = planDays.length ? planDays[planDays.length - 1].key : null;

  const sub =
    active === "plan"
      ? `${track?.name_ar ?? ""} · الخطة`
      : active === "taqadum"
      ? `${track?.name_ar ?? ""} · تقدّمي`
      : [track?.name_ar, countAr(stats.stageCount, nouns.stage), countAr(Math.round(stats.minutes / 60), nouns.hour)]
          .filter(Boolean)
          .join(" · ");

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">مساري</h1>
        <p className="page-sub">{sub}</p>
      </div>

      <div className="me-tabs">
        <div className="me-tabs__switcher">
          <Link className={`pill${active === "taqadum" ? " pill--on" : ""}`} href="/app/me">
            تقدّمي
          </Link>
          <Link className={`pill${active === "plan" ? " pill--on" : ""}`} href="/app/me/plan">
            الخطة
          </Link>
          <Link className="pill" href="/app/me/courses">
            كورساتي
          </Link>
        </div>
        <div className="me-tabs__tracks">
          <Link className="pill pill--dashed" href="/onboarding/known">
            + مسار جديد
          </Link>
        </div>
      </div>

      {extra ? <div style={{ marginTop: 14 }}>{extra}</div> : null}

      {active === "marahil" ? (
        <div className="trk">
          <div className="trk__side">
            <section className="trk-card">
              <h2 className="trk-card__label">تقدّمك</h2>
              <p className="trk-card__big">
                {doneStages === 0
                  ? "لسه مبديتش"
                  : `فاضل ${countAr(Math.max(0, stages.length - doneStages), nouns.stage)}`}
              </p>
              <div className="trk-progress">
                <span style={{ width: `${pct}%` }} />
              </div>
              <p className="trk-card__meta">
                {doneStages === 0
                  ? `فاضل ${countAr(stages.length, nouns.stage)} على المسار كله`
                  : `خلصت ${countAr(doneStages, nouns.stage)} من ${countAr(stages.length, nouns.stage)}`}
              </p>
            </section>

            <section className="trk-card">
              <h2 className="trk-card__label">
                {currentStage ? `شارة المرحلة ${ar(currentStage.ord)}` : "شارة المسار"}
              </h2>
              <div className="me-badge" aria-hidden="true" />
              <p className="trk-card__meta">بيطلع لوحدها أول ما المشروع يتراجع ويتقبل.</p>
            </section>

            <section className="trk-card trk-card--time">
              <h2 className="trk-card__label">وقتك</h2>
              <div className="trk-time">
                <div className="trk-time__row">
                  <span>في اليوم</span>
                  <b>{ar(daily)} دقيقة</b>
                </div>
                <div className="trk-time__row">
                  <span>أيام الأسبوع</span>
                  <b>{countAr(daysPerWeek, nouns.day)}</b>
                </div>
                <div className="trk-time__row">
                  <span>المرحلة تخلص في</span>
                  <b>{stageDays ? countAr(stageDays, nouns.day) : "—"}</b>
                </div>
              </div>
            </section>
          </div>

          <div className="trk__steps">
            {stages.map((stage) => {
              const stageProgress = progress.find((p) => p.stage_id === stage.id);
              const status = stageProgress?.status ?? "locked";
              const isDone = status === "done";
              const isNow = currentStage?.id === stage.id;
              const stageTaskCount = tasks.filter((t) => t.stage_id === stage.id).length;
              const stageDoneCount = tasks.filter((t) => t.stage_id === stage.id && t.status === "done").length;
              const project = projects.find((p) => p.stage_id === stage.id) ?? null;
              return (
                <div className="trk-step" key={stage.id}>
                  <span className={`trk-num${isDone ? " trk-num--done" : isNow ? " trk-num--now" : ""}`}>
                    {ar(stage.ord)}
                  </span>
                  <article className={`trk-stage${isNow ? " trk-stage--now" : ""}${isDone ? " trk-stage--done" : ""}`}>
                    <div className="trk-stage__body">
                      <h3 className="trk-stage__title">{stage.name_ar}</h3>
                      {isNow ? (
                        <>
                          <p className="trk-stage__sub">
                            {[
                              "المرحلة اللي إنت فيها",
                              stageTaskCount ? countAr(stageTaskCount, nouns.part) : "",
                              stageDoneCount ? `${ar(stageDoneCount)} خلصوا` : "",
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          <div className="me-chips">
                            {stageTaskCount ? (
                              <span className="me-chip me-chip--done">
                                {countAr(stageTaskCount, nouns.part)} ✓
                              </span>
                            ) : null}
                            <span className={`me-chip${currentProject ? " me-chip--done" : ""}`}>
                              مشروع المرحلة {currentProject ? "✓" : "!"}
                            </span>
                            <Link className="me-chip me-chip--now" href="/app">
                              دلوقتي
                            </Link>
                          </div>
                        </>
                      ) : isDone ? (
                        <p className="trk-stage__sub">
                          {[`خلصت المرحلة`, stageTaskCount ? countAr(stageTaskCount, nouns.part) : ""]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      ) : (
                        <p className="trk-stage__sub">
                          يفتح بعد ما تسلم مشروع المرحلة {ar(Math.max(1, stage.ord - 1))}
                        </p>
                      )}
                    </div>
                    <div className="trk-stage__actions">
                      {isDone ? (
                        <>
                          <span className="pill pill--teal">خلص</span>
                          <Link className="btn btn--sm" href={`/app/stage/${stage.id}`}>
                            راجع
                          </Link>
                        </>
                      ) : isNow ? (
                        <>
                          <span className="trk-stage__note">
                            {`المشروع آخر خطوة في المرحلة — سلمه وتفتح المرحلة ${ar(stage.ord + 1)}.`}
                          </span>
                          <Link className="btn btn--sm btn--primary" href={`/app/stage/${stage.id}/submit`}>
                            سلم المشروع
                          </Link>
                          <Link className="btn btn--sm" href={`/app/stage/${stage.id}`}>
                            شوف المشروع
                          </Link>
                        </>
                      ) : (
                        <span className="pill pill--dashed">مقفولة</span>
                      )}
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      ) : active === "plan" ? (
        <div className="me-plan">
          {planDays.length ? (
            <PlanList days={planDays} />
          ) : (
            <p className="me-empty">لسه مفيش خطة. اختار وقتك من صفحة المرحلة، والخطة هتظهر هنا يوم بيوم.</p>
          )}
        </div>
      ) : active === "progress" ? (
        <div className="trk">
          <div className="trk__side">
            <section className="trk-card trk-card--teal">
              <h2 className="trk-card__label">الهدف الجاي</h2>
              <p className="trk-card__big">
                {currentStage ? `تكمل المرحلة ${ar(currentStage.ord)}` : "المسار كله خلص"}
              </p>
              <div className="trk-progress">
                <span style={{ width: `${currentTasks.length ? Math.round((currentDone / currentTasks.length) * 100) : 0}%` }} />
              </div>
              <p className="trk-card__meta">
                {currentStage && currentTasks.length
                  ? `فاضل ${countAr(Math.max(0, currentTasks.length - currentDone), nouns.part)}${currentLastDay ? ` · قبل ${shortDateLabel(currentLastDay)}` : ""} · بمعدل ${countAr(daily, nouns.minute)} في اليوم`
                  : "أول ما تبدأ المرحلة، هدفك هيظهر هنا."}
              </p>
            </section>

            <section className="trk-card">
              <h2 className="trk-card__label">إعدادات التعلم</h2>
              <div className="trk-time">
                <div className="trk-time__row">
                  <span>التنبيه اليومي</span>
                  <b>{`${ar((profile?.reminder_hour ?? 19) % 12 || 12)} ${(profile?.reminder_hour ?? 19) < 12 ? "ص" : "م"}`}</b>
                </div>
                <div className="trk-time__row">
                  <span>وقت في الأسبوع</span>
                  <b>{countAr(Math.round((weekMinutes / 60) * 10) / 10, nouns.hour)}</b>
                </div>
              </div>
            </section>

            <section className="trk-card">
              <h2 className="trk-card__label">مساراتك التانية</h2>
              {otherTracks.length ? (
                <div className="trk-time">
                  {otherTracks.map((t) => (
                    <div className="trk-time__row" key={t.id}>
                      <span>{t.name_ar}</span>
                      <b>٠٪</b>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="trk-card__meta">مفيش مسارات تانية لسه — تقدر تختار مسار جديد من «تقني».</p>
              )}
            </section>
          </div>

          <div className="me-main">
            <div className="me-stats">
              <div className="me-stat">
                <span className="me-stat__num">{doneTasks.length ? ar(doneTasks.length) : "لسه"}</span>
                <span className="me-stat__label">درس خلصته</span>
              </div>
              <div className="me-stat">
                <span className="me-stat__num">{doneMinutes ? `${ar(Math.round((doneMinutes / 60) * 10) / 10)}` : "لسه"}</span>
                <span className="me-stat__label">ساعات تعلم</span>
              </div>
              <div className="me-stat">
                <span className="me-stat__num">{answered ? `٪${ar(Math.round((correct / answered) * 100))}` : "لسه"}</span>
                <span className="me-stat__label">أسئلة صح</span>
              </div>
              <div className="me-stat">
                <span className="me-stat__num">{streak.days ? ar(streak.days) : "لسه"}</span>
                <span className="me-stat__label">أيام ستريك</span>
              </div>
            </div>

            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">وقتك آخر أسبوع</h2>
                {weekAvg ? <span className="pill pill--sm">المتوسط {countAr(weekAvg, nouns.minute)}</span> : null}
              </div>
              {weekMax ? (
                <div className="me-chart">
                  {perDay.map((minutes, i) => (
                    <div className="me-chart__col" key={dayKeys[i]}>
                      <span
                        className={`me-chart__bar${minutes === weekMax ? " me-chart__bar--on" : ""}`}
                        style={{ height: `${Math.max(6, Math.round((minutes / weekMax) * 90))}%` }}
                      />
                      <span className="me-chart__day">{weekdayName(new Date(dayKeys[i]))}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="me-empty">لسه مفيش وقت متسجل. أول درس تخلصه هيظهر هنا.</p>
              )}
            </section>

            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">آخر نشاط</h2>
              </div>
              {recent.length ? (
                <div className="me-feed">
                  {recent.map((t) => (
                    <div className="me-feed__row" key={t.id}>
                      <span className="me-feed__date">
                        {new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long" }).format(new Date(t.done_at as string))}
                      </span>
                      <span className="me-feed__title">{t.title_ar}</span>
                      <span className="pill pill--teal pill--sm">{countAr(t.minutes ?? 0, nouns.minute)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="me-empty">مفيش نشاط لسه. ابدأ درس من «النهاردة» وهتلاقيه هنا.</p>
              )}
            </section>

            <section className="me-card">
              <div className="me-card__head">
                <h2 className="me-card__title">مشاريعي</h2>
                <span className="pill pill--sm">{`${ar(myProjects.length)}`}</span>
              </div>
              {myProjects.length ? (
                <>
                  {myProjects.slice(0, 3).map((project) => (
                    <div className="me-feed__row" key={project.id}>
                      <span className="me-feed__title">{stageNameById.get(project.stage_id) ?? "مشروع مرحلة"}</span>
                      <span className={`pill pill--sm${project.status === "approved" ? " pill--teal" : project.status === "rejected" ? " pill--peach" : ""}`}>
                        {PROJECT_STATUS_LABEL[project.status]}
                      </span>
                    </div>
                  ))}
                  <Link className="btn btn--sm" style={{ marginTop: 8 }} href={`/app/me/projects?track=${enrollment?.track_id ?? ""}`}>
                    كل مشاريع المسار
                  </Link>
                </>
              ) : (
                <p className="me-empty">مفيش مشاريع في المسار ده لسه.</p>
              )}
            </section>
          </div>
        </div>
      ) : (
        <div className="me-cards">
          {trackBoxes.map((box) => (
            <Link key={box.id} href={`/app/me/track/${box.id}`} className="trk-card" style={{ textDecoration: "none", color: "inherit" }}>
              <div className="me-card__head">
                <h2 className="me-card__title">{box.name}</h2>
                <span className="pill pill--sm">{box.stages ? `${ar(box.done)} من ${ar(box.stages)}` : "لسه"}</span>
              </div>
              {box.pct ? (
                <div className="trk-progress">
                  <span style={{ width: `${box.pct}%` }} />
                </div>
              ) : null}
              <p className="me-empty" style={{ marginTop: 8 }}>{box.current ?? "اختار مرحلتك وابدأ"}</p>
              <span className="btn btn--primary btn--sm card-go">تقدّمي</span>
            </Link>
          ))}
          {courseBoxes.map((box) => (
            <Link key={box.id} href={box.href} className="trk-card" style={{ textDecoration: "none", color: "inherit" }}>
              <div className="me-card__head">
                <h2 className="me-card__title">{box.title}</h2>
                <span className="pill pill--sm">
                  {box.days ? `${ar(box.done)} من ${countAr(box.days, nouns.part)}` : "لسه"}
                </span>
              </div>
              {box.pct ? (
                <div className="trk-progress">
                  <span style={{ width: `${box.pct}%` }} />
                </div>
              ) : null}
              <p className="me-empty" style={{ marginTop: 8 }}>{box.current ?? "اختار مصدر الكورس وجهّز وقتك"}</p>
              <span className="btn btn--primary btn--sm card-go">تقدّمي</span>
            </Link>
          ))}
          {trackBoxes.length || courseBoxes.length ? null : (
            <div className="empty-box">
              <p className="empty-box__title">مفيش مسار لسه</p>
              <p className="empty-box__body">اختار مسار وهتلاقيه هنا بتقدمك.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
