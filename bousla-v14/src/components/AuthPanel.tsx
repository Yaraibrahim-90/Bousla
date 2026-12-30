import { Brand } from "@/components/Brand";

/* Left peach panel of the auth screens (design pages 1-2). */
export function AuthPanel({ steps = false }: { steps?: boolean }) {
  return (
    <aside className="auth__panel">
      <div className="auth__ring" />
      <div className="auth__panel-in">
        <Brand size={26} />
        <h2 className="auth__panel-title">
          مسار واحد
          <br />
          على قد <span className="teal">وقتك</span>.
        </h2>

        {steps ? (
          <div className="auth__steps">
            <span className="auth__step">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6.2" stroke="#33200f" strokeWidth="1.3" />
                <path d="M8 5v3.4l2 1.4" stroke="#33200f" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              اختار مجالك
            </span>
            <span className="auth__step">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6.2" stroke="#33200f" strokeWidth="1.3" />
                <path d="M8 4.4V8l2.2 1.6" stroke="#33200f" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              حدد وقتك في اليوم
            </span>
            <span className="auth__step">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6.2" stroke="#33200f" strokeWidth="1.3" />
                <path d="M5.6 8.2 7.3 9.9l3.2-3.6" stroke="#33200f" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              ابدأ أول درس النهاردة
            </span>
          </div>
        ) : null}

      </div>
    </aside>
  );
}
