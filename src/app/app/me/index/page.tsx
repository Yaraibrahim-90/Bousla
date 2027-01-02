import { redirect } from "next/navigation";

/* المراحل lives in تقني only — مساري shows the cards and each card's own تقدّمي page */
export default function MeIndexPage() {
  redirect("/app/me");
}
