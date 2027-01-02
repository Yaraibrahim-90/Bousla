import Link from "next/link";
import { notFound } from "next/navigation";
import { SourcesPicker, type SourceOption } from "@/components/SourcesPicker";
import { getProfile, getSourcePartsMany, requireUser } from "@/lib/data";
import { countAr, LANG_LABEL, nouns, shortMinutes, SOURCE_TYPE_LABEL } from "@/lib/format";
import { chooseCourseSourceAction } from "@/app/actions/courses";

function videoIdFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(/youtu\.be\/([A-Za-z0-9_-]{11})/) ?? url.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

/* the course's sources page IS the stage's sources page: same picker, same cards, same choose */
export default async function CourseSourcesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();

  const [courseRes, linkRes, enrollRes, profile] = await Promise.all([
    supabase.from("courses").select("id, title_ar, summary_ar").eq("id", id).maybeSingle(),
    supabase
      .from("course_sources")
      .select("source_id, source:sources(id, title_ar, url, type, lang, level, total_minutes, is_free, provider)")
      .eq("course_id", id)
      .order("sort", { ascending: true }),
    supabase.from("course_enrollments").select("source_id").eq("course_id", id).eq("user_id", user.id).maybeSingle(),
    getProfile(supabase, user.id),
  ]);
  if (!courseRes.data) notFound();
  const course = courseRes.data as { id: string; title_ar: string; summary_ar: string | null };
  const links = ((linkRes.data ?? []) as unknown) as {
    source_id: string;
    source: {
      id: string;
      title_ar: string;
      url: string | null;
      type: string | null;
      lang: string | null;
      level: string | null;
      total_minutes: number | null;
      is_free: boolean | null;
      provider: string | null;
    } | null;
  }[];
  const chosenSourceId = (enrollRes.data as { source_id: string | null } | null)?.source_id ?? null;

  const parts = await getSourcePartsMany(
    supabase,
    links.map((row) => row.source_id),
  );

  const options: SourceOption[] = [];
  for (const link of links) {
    const source = link.source;
    if (!source) continue;
    const own = parts.filter((part) => part.source_id === link.source_id);
    options.push({
      sourceId: link.source_id,
      title: source.title_ar,
      meta: [
        SOURCE_TYPE_LABEL[source.type ?? ""] ?? source.type ?? "",
        LANG_LABEL[source.lang ?? ""] ?? "",
        source.level ?? "",
        source.total_minutes ? shortMinutes(source.total_minutes) : "",
        own.length ? countAr(own.length, nouns.part) : "",
      ]
        .filter(Boolean)
        .join(" · "),
      isDefault: link.source_id === chosenSourceId,
      type: source.type ?? "",
      lang: source.lang ?? "",
      isFree: source.is_free === true,
      level: source.level,
      minutes: source.total_minutes ?? 0,
      partCount: own.length,
      parts: own.map((part) => ({ title: part.title ?? "", minutes: part.minutes ?? null })),
      videoId: own.find((part) => part.video_id)?.video_id ?? videoIdFromUrl(source.url),
      description: null,
      provider: source.provider,
    });
  }

  return (
    <div className="page">
      <SourcesPicker
        stageId={id}
        stageOrd={1}
        stageName={course.title_ar}
        trackName={course.summary_ar ?? course.title_ar}
        why={course.summary_ar}
        dailyMinutes={profile?.daily_minutes ?? 30}
        sources={options}
        kind="course"
        idName="courseId"
        action={chooseCourseSourceAction}
        backHref={`/app/course/${id}`}
      />

      <div className="suggest">
        <span>مش لاقي مصدر كويس؟ اقترح واحد</span>
        <Link className="btn btn--sm" href={`/app/suggest?kind=source&course=${id}`}>
          اقترح مصدر
        </Link>
      </div>
    </div>
  );
}
