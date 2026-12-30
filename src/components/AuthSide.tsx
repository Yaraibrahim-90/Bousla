import { Brand } from "@/components/Icons";

export function AuthSide() {
  return (
    <aside className="auth__side">
      <div className="auth__side-inner">
        <Brand size={24} text={18} />
        <h2 className="auth__side-title">
          مسار واحد
          <br />
          على قد <span className="teal">وقتك</span>.
        </h2>
        <div className="auth__step">
          <span className="dot">١</span> اختار مجالك
        </div>
        <div className="auth__step">
          <span className="dot">٢</span> حدد وقتك في اليوم
        </div>
        <div className="auth__step">
          <span className="dot">٣</span> ابدأ أول درس النهارده
        </div>
        <div className="auth__quote">
          خلصت أول مرحلة في ٩ أيام بدل ٣ أسابيع، لأن كل يوم كان قدامى خطوة واحدة بس.
        </div>
      </div>
    </aside>
  );
}
