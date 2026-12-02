import Link from "next/link";
import type { FieldRow } from "@/lib/catalog";

export default function FieldList({ fields }: { fields: FieldRow[] }) {
  if (!fields.length) return <div className="card card-dashed">لسه مفيش مجالات هنا. قريباً.</div>;
  return <div className="chips">{fields.map((f) => <Link key={f.id} href={`/path/${f.slug}`} className="chip" aria-pressed="false">{f.title}</Link>)}</div>;
}
