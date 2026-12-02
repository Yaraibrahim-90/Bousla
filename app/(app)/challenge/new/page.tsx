import Link from "next/link";
import { BackButton } from "@/components/ui";
import { StageChallengeForm } from "@/components/ChallengeForms";
import { myPaths } from "@/lib/myprogress";

export default async function NewChallenge() {
  const { paths } = await myPaths();
  return (
    <>
      <div className="row"><BackButton href="/profile" /><div style={{ display: "flex", flexDirection: "column" }}><h1 style={{ fontSize: 22 }}>تحدي جديد</h1><span className="muted" style={{ fontSize: 13 }}>إنتو بتتحدوا في إيه؟</span></div></div>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10, background: "var(--selected)" }}>
        <b style={{ fontSize: 17 }}>في مرحلة بذاكرها</b>
        <span className="muted" style={{ fontSize: 13 }}>اختار مرحلة من اللي إنت فيها. المصادر والوقت متحددين من عندك.</span>
        <StageChallengeForm paths={paths.map((p) => ({ stageKey: p.stageKey, stageName: p.stageName, fieldTitle: p.fieldTitle }))} />
      </div>
      <Link href="/challenge/new/free" className="card" style={{ display: "flex", alignItems: "center", gap: 12, boxShadow: "var(--shadow-btn)" }}>
        <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}><b style={{ fontSize: 17 }}>تحدي حر</b><span className="muted" style={{ fontSize: 13 }}>أي حاجة إنتو عايزينها. اكتب اسمه وصحابك يدخلوا، وإنتو اللي تحددوا الباقي.</span></span>
        <b style={{ fontSize: 20 }}>‹</b>
      </Link>
      <span className="muted" style={{ fontSize: 12 }}>بعد ما تبدأوا: بتبعت لينك لصحابك، وكل واحد بيشوف النسبة والإنجاز بس.</span>
    </>
  );
}
