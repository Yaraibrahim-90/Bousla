import Link from "next/link";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/ui";
import { getField } from "@/lib/catalog";
import Bidi from "@/components/Bidi";

export default async function Roadmap({ params }: { params: Promise<{ field: string }> }) {
  const { field } = await params;
  const r = await getField(field);
  if (!r) notFound();
  const { field: f, stages } = r;
  return (
    <>
      <BackButton href={f.section === "tech" ? "/tech" : "/languages"} />
      <h1 style={{ fontSize: 28 }}><Bidi text={f.title} /></h1>
      <p className="muted">{stages.length} مراحل. {f.blurb}</p>
      {stages.length === 0 ? <div className="card card-dashed">المراحل لسه بتتجهّز.</div> : null}
      {stages.map((s, i) => (
        <Link key={s.id} href={`/path/${field}/${i + 1}/sources`} className="card" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <b style={{ fontSize: 13, color: "var(--teal)" }}>المرحلة {i + 1}</b>
          <b style={{ fontSize: 19 }}><Bidi text={s.name} /></b>
          <span className="muted" style={{ fontSize: 14 }}>{s.why}</span>
          {s.can_do ? <span style={{ fontSize: 13 }}>هتقدر: {s.can_do}</span> : null}
        </Link>
      ))}
    </>
  );
}
