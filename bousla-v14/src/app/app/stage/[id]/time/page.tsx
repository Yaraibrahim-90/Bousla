import { redirect } from "next/navigation";

export default async function StageTimeRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/plan/${id}`);
}
