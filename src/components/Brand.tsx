/* Brand marks drawn from the design: an orange disc with a small compass inside. */

export function Mark({ size = 25 }: { size?: number }) {
  return (
    <span className="mark" style={{ width: size, height: size }}>
      <svg width={size * 0.66} height={size * 0.72} viewBox="0 0 16 18" fill="none">
        <path d="M8 1.4 11 9H5Z" fill="#1e7a66" stroke="#33200f" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M8 16.6 11 9H5Z" fill="#8c4a1b" stroke="#33200f" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="8" cy="9" r="1.6" fill="#fffdf8" stroke="#33200f" strokeWidth="1.1" />
      </svg>
    </span>
  );
}

export function Brand({ size = 25 }: { size?: number }) {
  return (
    <span className="brand">
      <Mark size={size} />
      بوصلة
    </span>
  );
}

/* The landing hero illustration: a compass inside a soft circle. */
export function HeroCompass() {
  return (
    <div className="hero__circle">
      <svg width="330" height="330" viewBox="0 0 330 330" fill="none">
        <circle cx="165" cy="165" r="163.5" fill="#fcf1e1" stroke="#33200f" strokeWidth="1.6" />
        <rect
          x="77.5"
          y="76"
          width="175"
          height="178"
          rx="42"
          fill="#f2a03c"
          stroke="#33200f"
          strokeWidth="9"
        />
        <path d="M165 100 185 165h-40Z" fill="#1e7a66" stroke="#33200f" strokeWidth="6" strokeLinejoin="round" />
        <path d="M165 230 185 165h-40Z" fill="#8c4a1b" stroke="#33200f" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="165" cy="165" r="11" fill="#fffdf8" stroke="#33200f" strokeWidth="5" />
      </svg>
    </div>
  );
}
