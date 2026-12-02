// يلف الكلمات الإنجليزي جوه النص العربي عشان ترتيبها ما يتلخبطش (Google Sheets مثلاً)
export default function Bidi({ text }: { text: string }) {
  const parts = text.split(/([A-Za-z0-9][A-Za-z0-9 .,+#/&'’-]*[A-Za-z0-9+#]|[A-Za-z0-9])/);
  return <>{parts.map((p, i) => (i % 2 ? <bdi key={i} dir="ltr">{p}</bdi> : p))}</>;
}
