import Link from "next/link";
import { notFound } from "next/navigation";
import { StageSources, type StageSourceCard } from "@/components/StageSources";
import { getSourcePartsMany, requireUser } from "@/lib/data";
import { ar, countAr, LANG_LABEL, minutesLabel, nouns, shortMinutes, SOURCE_TYPE_LABEL } from "@/lib/format";
import { chooseCourseSourceAction } from "@/app/actions/courses";

type Course = { id: string; title_ar: string; summary_ar: string | null; level: string | null; questions?: unknown };
type LinkRow = {
  source_id: string;
  source: {
    id: string;
    title_ar: string;
    url: string | null;
    type: string | null;
    lang: string | null;
    level: string | null;
    total_minutes: number | null;
  } | null;
};

function videoIdFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/) ?? url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

/* the course page IS the stage page: same source cards, same swap, same «كمل بالمصدر دا».
   the only additions are the course's own questions and project, in the same panel language. */
export default async function CoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ imported?: string; error?: string }>;
}) {
  const { id } = await params;
  const { imported, error } = await searchParams;
  const { supabase, user } = await requireUser();

  const [courseRes, linkRes, enrollRes, profileRes] = await Promise.all([
    supabase.from("courses").select("id, title_ar, summary_ar, level, questions").eq("id", id).maybeSingle(),
    supabase
      .from("course_sources")
      .select("source_id, source:sources(id, title_ar, url, type, lang, level, total_minutes)")
      .eq("course_id", id)
      .order("sort", { ascending: true }),
    supabase
      .from("course_enrollments")
      .select("id, source_id, daily_minutes")
      .eq("course_id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase.from("profiles").select("daily_minutes, days_per_week").eq("id", user.id).maybeSingle(),
  ]);
  if (!courseRes.data) notFound();
  const course = courseRes.data as Course;
  const links = ((linkRes.data ?? []) as unknown) as LinkRow[];
  const enrollment = enrollRes.data as { id: string; source_id: string | null; daily_minutes: number | null } | null;
  const profile = profileRes.data as { daily_minutes: number | null; days_per_week: number | null } | null;

  const [taskRes, partsBySource] = await Promise.all([
    enrollment
      ? supabase
          .from("course_tasks")
          .select("id, status, source_part_id, day_index")
          .eq("course_enrollment_id", enrollment.id)
          .order("day_index", { ascending: true })
      : Promise.resolve({ data: [] as { id: string; status: string; source_part_id: string | null; day_index: number }[] }),
    getSourcePartsMany(
      supabase,
      links.map((row) => row.source_id),
    ),
  ]);
  const tasks = ((taskRes.data ?? []) as unknown) as { id: string; status: string; source_part_id: string | null }[];
  const doneTasks = tasks.filter((task) => task.status === "done").length;
  const courseFinished = tasks.length > 0 && doneTasks === tasks.length;
  const nextTask = tasks.find((task) => task.status !== "done") ?? null;
  const questionCount = Array.isArray(course.questions) ? course.questions.length : 0;
  const partsOf = (sourceId: string) => partsBySource.filter((part) => part.source_id === sourceId);

  const chosenRow =
    links.find((row) => row.source_id === enrollment?.source_id) ?? links.find((row) => row.source) ?? null;

  const cards: StageSourceCard[] = [];
  for (const link of links) {
    const source = link.source;
    if (!source) continue;
    const sourceParts = partsOf(link.source_id);
    const videoId = sourceParts.find((part) => part.video_id)?.video_id ?? videoIdFromUrl(source.url);
    cards.push({
      sourceId: link.source_id,
      title: source.title_ar,
      meta: [
        SOURCE_TYPE_LABEL[source.type ?? ""] ?? source.type ?? "",
        LANG_LABEL[source.lang ?? ""] ?? "",
        source.level ?? "",
        source.total_minutes ? shortMinutes(source.total_minutes) : "",
        sourceParts.length ? countAr(sourceParts.length, nouns.part) : "",
      ]
        .filter(Boolean)
        .join(" · "),
      minutes: source.total_minutes ?? 0,
      partCount: sourceParts.length,
      videoId,
      isChosen: link.source_id === enrollment?.source_id,
      parts: sourceParts.map((part) => ({ ord: part.ord, title: part.title, minutes: part.minutes })),
    });
  }

  /* before the course is started, the first card stands in for the default the stage page has,
     so «كمل بالمصدر دا» is live from the first second instead of waiting for a tap */
  if (!enrollment && cards.length) cards[0].isChosen = true;

  const daily = Math.max(5, enrollment?.daily_minutes ?? profile?.daily_minutes ?? 30);
  const daysPerWeek = Math.min(7, Math.max(1, profile?.days_per_week ?? 5));
  const totalMinutes = chosenRow?.source?.total_minutes ?? 0;
  const studyDays = totalMinutes ? Math.ceil(totalMinutes / daily) : 0;
  const estDays = studyDays ? Math.ceil((studyDays * 7) / daysPerWeek) : 0;

  return (
    <div className="page">
      <div className="page-head">
        <h1 className="page-title">{course.title_ar}</h1>
        <p className="page-sub">
          {course.summary_ar ?? "كورس"} · {countAr(cards.length, nouns.source)} للكورس
        </p>
      </div>

      {imported ? <div className="notice-strip">الكورس اتعمل، اختار مصدره وابدأ.</div> : null}
      {error ? <div className="form-error">مقدرناش نبدأ الكورس، جرّب تاني.</div> : null}

      <div className="trk">
        <div className="trk__side">
          <section className="trk-card trk-card--teal">
            <h2 className="trk-card__label">وقت الكورس</h2>
            <p className="trk-card__big">{minutesLabel(totalMinutes)}</p>
            <p className="trk-card__meta">
              بمعدل {countAr(daily, nouns.minute)} في اليوم، {countAr(daysPerWeek, nouns.day)} في الأسبوع.
            </p>
            <p className="trk-card__meta">يعني {countAr(estDays, nouns.day)} على التقويم.</p>
            <p className="trk-card__meta">تقدر تغيّر الوقت من «جهّز وقتك».</p>
          </section>

          {course.summary_ar ? (
            <section className="trk-card trk-card--grow">
              <h2 className="trk-card__label">قبل ما تبدأ</h2>
              <p className="trk-card__body">{course.summary_ar}</p>
            </section>
          ) : null}
        </div>

        <div className="stg">
          {cards.length ? (
            <StageSources
              stageId={id}
              idName="courseId"
              cards={cards}
              changeHref={`/app/course/${id}/sources`}
              hint="أو مش عاجبك، اختار مصدر تاني لنفس الكورس."
              partsLabel="أجزاء الكورس"
              action={chooseCourseSourceAction}
              nextTaskHref={enrollment ? (nextTask ? `/app/course/${id}/day/${nextTask.id}` : `/app/course/${id}/plan`) : null}
            />
          ) : (
            <div className="empty-box">
              <p className="empty-box__title">الكورس ده لسه من غير مصادر</p>
              <p className="empty-box__body">أول ما يتضافله مصدر، هتقدر تبدأ منه هنا.</p>
            </div>
          )}

          {cards.length ? (
            <section className="trk-card">
              <h2 className="trk-card__label">أسئلة الكورس</h2>
              <div className="adm-list">
                {courseFinished && questionCount ? (
                  <Link className="adm-row adm-row--tight" href={`/app/course/${id}/quiz`}>
                    <div className="adm-row__body">
                      <div className="adm-row__title">أسئلة الكورس</div>
                      <div className="adm-row__meta">
                        {countAr(questionCount, { one: "سؤال", two: "سؤالين", few: "أسئلة", many: "سؤال" })}
                      </div>
                    </div>
                    <span className="adm-pill">ابدأ</span>
                  </Link>
                ) : (
                  <div className="adm-row adm-row--tight">
                    <div className="adm-row__body">
                      <div className="adm-row__title">أسئلة الكورس</div>
                      <div className="adm-row__meta">
                        {!enrollment
                          ? "بيتفتح بعد آخر يوم في الكورس"
                          : !questionCount
                            ? "لسه مفيش أسئلة للكورس"
                            : `${ar(doneTasks)} من ${ar(tasks.length)} أيام — بتفتح لما تخلصهم كلهم`}
                      </div>
                    </div>
                    <span className="adm-pill">مقفولة</span>
                  </div>
                )}

                <h2 className="trk-card__label" style={{ marginTop: 12 }}>
                  مشروع الكورس
                </h2>
                {courseFinished ? (
                  <Link className="adm-row adm-row--tight" href={`/app/course/${id}/project`}>
                    <div className="adm-row__body">
                      <div className="adm-row__title">سلّم شغلك</div>
                      <div className="adm-row__meta">مشروع واحد في آخر الكورس</div>
                    </div>
                    <span className="adm-pill">سلّم</span>
                  </Link>
                ) : (
                  <div className="adm-row adm-row--tight">
                    <div className="adm-row__body">
                      <div className="adm-row__title">سلّم شغلك</div>
                      <div className="adm-row__meta">
                        {enrollment ? "بيتفتح مع أسئلة الكورس بعد كل الأيام" : "بيتفتح بعد آخر يوم في الكورس"}
                      </div>
                    </div>
                    <span className="adm-pill">مقفولة</span>
                  </div>
                )}
              </div>
            </section>
          ) : null}

          {enrollment ? (
            <div className="notice-strip">
              <span>
                خطة الكورس يوم بيوم <Link href={`/app/course/${id}/plan`}>من هنا ←</Link>
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
