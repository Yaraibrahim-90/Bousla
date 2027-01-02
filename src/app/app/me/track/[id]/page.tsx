import { MeView } from "../../view";

/* the old مساري dashboard, scoped to the one track the student pressed «تقدّمي» on */
export default async function MeTrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MeView tab="progress" enrollmentId={id} />;
}
