const INK = "#2B1B0E", OR = "#F28C28", TEAL = "#0F7B6C", YEL = "#F7D44C", RED = "#E5533D", BLUE = "#5B6FD6", GRN = "#8CC152";
const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
function face(cx = 50, cy = 52, m: "smile" | "open" = "smile") {
  let e = "";
  for (const dx of [-12, 12]) e += `<circle cx="${cx + dx}" cy="${cy}" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${cx + dx + (dx > 0 ? 1 : -1)}" cy="${cy + 1}" r="3" fill="${INK}"/>`;
  const mo = m === "smile"
    ? `<path d="M${cx - 9} ${cy + 12} Q${cx} ${cy + 21} ${cx + 9} ${cy + 12}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M${cx - 8} ${cy + 11} Q${cx} ${cy + 25} ${cx + 8} ${cy + 11} Z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  return e + mo + `<circle cx="${cx - 22}" cy="${cy + 10}" r="4" fill="#F28C8C" opacity=".6"/><circle cx="${cx + 22}" cy="${cy + 10}" r="4" fill="#F28C8C" opacity=".6"/>`;
}
const leaf = (x = 50, y = 24) => `<path d="M${x} ${y} Q${x + 8} ${y - 14} ${x + 22} ${y - 8} Q${x + 14} ${y + 6} ${x} ${y}Z" fill="${TEAL}" ${S}/>`;

const ART: Record<string, string> = {
  A1: `<circle cx="50" cy="56" r="34" fill="${OR}" ${S}/>${leaf(50, 24)}${face(50, 54)}`,
  A2: `<ellipse cx="50" cy="56" rx="38" ry="30" fill="${YEL}" ${S}/><path d="M12 56 L6 52 M88 56 L94 52" ${S}/>${leaf(52, 27)}${face(50, 55, "open")}`,
  A3: `<path d="M10 46 A40 40 0 0 0 90 46 Z" fill="${RED}" ${S}/><path d="M10 46 H90" stroke="${GRN}" stroke-width="7" stroke-linecap="round"/><circle cx="26" cy="64" r="2.5" fill="${INK}"/><circle cx="70" cy="62" r="2.5" fill="${INK}"/><circle cx="50" cy="75" r="2.5" fill="${INK}"/>${face(50, 44)}`,
  A4: `<path d="M50 90 C20 74 12 48 22 34 Q50 24 78 34 C88 48 80 74 50 90Z" fill="${RED}" ${S}/><path d="M34 26 L50 36 L66 26 L58 40 L42 40Z" fill="${TEAL}" ${S}/><g fill="${YEL}"><ellipse cx="30" cy="66" rx="2" ry="3"/><ellipse cx="70" cy="66" rx="2" ry="3"/><ellipse cx="50" cy="78" rx="2" ry="3"/><ellipse cx="38" cy="78" rx="1.6" ry="2.4"/><ellipse cx="62" cy="78" rx="1.6" ry="2.4"/></g>${face(50, 52)}`,
  A5: `<circle cx="50" cy="58" r="33" fill="${BLUE}" ${S}/><path d="M38 26 L42 16 L50 24 L58 16 L62 26Z" fill="${BLUE}" ${S}/>${face(50, 56, "open")}`,
  A6: `<path d="M50 12 C70 12 82 40 82 62 C82 80 68 91 50 91 C32 91 18 80 18 62 C18 40 30 12 50 12Z" fill="${GRN}" ${S}/><path d="M50 22 C64 22 73 44 73 62 C73 75 63 84 50 84 C37 84 27 75 27 62 C27 44 36 22 50 22Z" fill="#E4F0B5"/><circle cx="50" cy="72" r="10" fill="#8B5A2B" ${S}/>${face(50, 48)}`,
};

/** need = أطول سلسلة أيام ورا بعض لازمة عشان الشخصية تتفتح */
export const AVATARS = [
  { key: "A1", name: "برتقالة", need: 0 },
  { key: "A2", name: "ليمونة", need: 0 },
  { key: "A3", name: "بطيخة", need: 0 },
  { key: "A4", name: "فراولة", need: 0 },
  { key: "A5", name: "توتة", need: 7 },
  { key: "A6", name: "أفوكادو", need: 14 },
];
export const isAvatarKey = (k: string) => AVATARS.some((a) => a.key === k);

export function Avatar({ k = "A1", size = 48 }: { k?: string; size?: number }) {
  const art = ART[k] ?? ART.A1;
  return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="شخصية" style={{ flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: art }} />;
}
export function LockedAvatar({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="مقفولة" style={{ flexShrink: 0 }}>
      <circle cx="50" cy="54" r="34" fill="#E8D9BF" stroke="#6B5642" strokeWidth="3" strokeDasharray="6 5" />
      <rect x="36" y="48" width="28" height="22" rx="5" fill="#6B5642" />
      <path d="M41 48 V42 A9 9 0 0 1 59 42 V48" fill="none" stroke="#6B5642" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
