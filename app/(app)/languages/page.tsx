import FieldList from "@/components/FieldList";
import HubTabs from "@/components/HubTabs";
import CoursesList from "@/components/CoursesList";
import { listCourses, listFields } from "@/lib/catalog";

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if ((await searchParams).tab === "courses") return (<><h1 style={{ fontSize: 30 }}>لغات</h1><HubTabs base="/languages" tab="courses" /><CoursesList courses={await listCourses("languages")} /></>);
  const fields = await listFields("languages");
  return (
    <>
      <h1 style={{ fontSize: 30 }}>لغات</h1>
      <HubTabs base="/languages" tab="roadmaps" />
      <p className="muted">اختار اللغة، وهنطلّع لك مراحل ومصادر وخطة بوقتك.</p>
      <FieldList fields={fields} />
    </>
  );
}
