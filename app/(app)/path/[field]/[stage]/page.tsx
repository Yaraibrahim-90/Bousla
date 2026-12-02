import { redirect } from "next/navigation";

export default async function StageIndex({ params }: { params: Promise<{ field: string; stage: string }> }) {
  const { field, stage } = await params;
  redirect(`/path/${field}/${stage}/sources`);
}
