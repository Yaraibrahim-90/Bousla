import Link from "next/link";
import { Brand, HeroCompass } from "@/components/Brand";
import { QUESTIONS } from "@/content/onboarding";
import { ar } from "@/lib/format";

export default function Landing() {
  return (
    <main className="site">
      <header className="site-head">
        <Brand />
        <div className="site-head__actions">
          <Link href="/login" className="btn">دخول</Link>
          <Link href="/signup" className="btn btn--primary">ابدأ مجانًا</Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero__copy">
          <h1 className="hero__title">
            بَطّل تدور
            <br />
            في يوتيوب.
            <em>الطريق بقى مرسوم.</em>
          </h1>
          <p className="hero__sub">
            قلنا مجالك ووقتك، وإحنا نقسملك المسار خطوة خطوة، بمصادر راجعها الفريق. مجانًا.
          </p>
          <div className="hero__cta">
            <Link href="/signup" className="btn btn--primary hero__btn">ابدأ مجانًا</Link>
          </div>
        </div>
        <div className="hero__art">
          <HeroCompass />
        </div>
      </section>

      <section className="journey">
        <div className="journey__head">
          <h2 className="sec__title">رحلة الطالب من أول دقيقة</h2>
          <p className="sec__sub">
            مش بنرميك على صفحة فاضية: بتقولنا عارف ولا مش عارف، وإحنا نوصلك للمسار.
          </p>
        </div>

        <div className="journey__row">
          <div className="jcard">
            <div className="jcard__label">١ · إنشاء حساب</div>
            <div className="jinput">الاسم</div>
            <div className="jinput">الايميل</div>
            <div className="jbox">
              <div className="btn btn--primary">إنشاء الحساب</div>
            </div>
          </div>

          <span className="jarrow">
            <svg width="12" height="7" viewBox="0 0 12 7" fill="none">
              <path d="M11 3.5H1.6M4.2 1 1.4 3.5l2.8 2.5" stroke="#c2af99" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>

          <div className="jcard">
            <div className="jcard__label">٢ · عارف عايز إيه؟</div>
            <div className="btn" style={{ background: "var(--peach)", fontSize: 9.5, padding: "4px 0" }}>
              أيوه، عارف
            </div>
            <div className="btn" style={{ fontSize: 9.5, padding: "4px 0" }}>لأ، مش عارف</div>
            <div className="jcard__meta" style={{ marginTop: "auto", color: "var(--teal)" }}>
              تخطى دلوقتي —
            </div>
          </div>

          <span className="jarrow">
            <svg width="12" height="7" viewBox="0 0 12 7" fill="none">
              <path d="M11 3.5H1.6M4.2 1 1.4 3.5l2.8 2.5" stroke="#c2af99" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>

          <div className="jcard">
            <div className="jcard__label">٣ · على حسب إجابتك</div>
            <div className="jcard__title" style={{ fontSize: 10 }}>عارف؟ تقني ولا لغات؟</div>
            <div className="jpills">
              <span className="jpill jpill--on">تقني</span>
              <span className="jpill">لغات</span>
            </div>
            <div className="jcard__meta">{`مش عارف؟ ${ar(QUESTIONS.length)} أسئلة`}</div>
            <div className="jsegs">
              <span className="jseg jseg--teal" />
              <span className="jseg jseg--teal" />
              <span className="jseg jseg--orange" />
              <span className="jseg" />
              <span className="jseg" />
            </div>
          </div>

          <span className="jarrow">
            <svg width="12" height="7" viewBox="0 0 12 7" fill="none">
              <path d="M11 3.5H1.6M4.2 1 1.4 3.5l2.8 2.5" stroke="#c2af99" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>

          <div className="jcard">
            <div className="jcard__label">٤ · المسار ومراحله</div>
            <div className="jstage">
              <span className="jstage__name">المرحلة ١</span>
              <span className="jstage__bar"><i style={{ width: "100%" }} /></span>
              <span className="jcheck">✓</span>
            </div>
            <div className="jstage">
              <span className="jstage__name">المرحلة ٢</span>
              <span className="jstage__bar"><i style={{ width: "40%" }} /></span>
            </div>
            <div className="jstage">
              <span className="jstage__name">المرحلة ٣</span>
              <span className="jstage__bar" />
              <span className="jlock">🔒</span>
            </div>
          </div>

          <span className="jarrow">
            <svg width="12" height="7" viewBox="0 0 12 7" fill="none">
              <path d="M11 3.5H1.6M4.2 1 1.4 3.5l2.8 2.5" stroke="#c2af99" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>

          <div className="jcard jcard--peach">
            <div className="jcard__label">٥ · النهاردة</div>
            <div className="jcard__panel" style={{ marginTop: 8, display: "flex", flexDirection: "column", flex: 1 }}>
              <div className="jcard__title">مراجعة SQL — المرحلة ٢</div>
              <div className="jcard__meta">٢٥ دقيقة · مصدرك المختار</div>
              <div className="btn btn--primary" style={{ width: "100%", fontSize: 10, padding: "5px 0", marginTop: "auto" }}>
                خلصت
              </div>
            </div>
          </div>
        </div>
      </section>


      <section className="feats">
        <div className="sec--center">
          <h2 className="sec__title">إيه اللي بوصلة بتعمله</h2>
          <p className="sec__sub">كل حاجة هنا موجودة في التطبيق فعلاً، مش كلام بروشور.</p>
        </div>
        <div className="feats__grid">
          {[
            ["مسار مرتّب بالمراحل", "كل مسار مقسّم مراحل، وكل مرحلة ليها مخرَج واضح تعرفه قبل ما تبدأها."],
            ["مصادر تختارها إنت", "لكل مرحلة أكتر من مصدر، عربي وإنجليزي، وإنت اللي تختار وتغيّر وقت ما تحب."],
            ["خطة على وقتك", "تقول وقتك في اليوم، والمرحلة بتتقسم على أيامك بدل ما تتحسب بالساعات."],
            ["سؤال بعد كل جزء", "أسئلة بتظهر تحت الفيديو بعد الجزء اللي خلصته، على اللحظة اللي اتسألت عليها."],
            ["كويز لكل جلسة", "بعد الدرس بتتأكد إنك فهمت، والنتيجة بتتسجل على مرحلتك."],
            ["ستريك أيامك", "عدد الأيام المتتالية اللي ذاكرت فيها، من غير ما تحسبها بنفسك."],
          ].map(([t, d]) => (
            <article className="feat" key={t}>
              <h3 className="feat__title">{t}</h3>
              <p className="feat__text">{d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="how">
        <h2 className="sec__title">إزاي بوصلة بتشتغل؟</h2>
        <p className="sec__sub">٤ خطوات من أول ما تدخل لحد أول مشروع.</p>
        <div className="how__grid">
          {[
            ["١", "قولنا مجالك", `جاوب ${ar(QUESTIONS.length)} أسئلة صغيرة، أو اختار مجالك بنفسك من الكتالوج.`],
            ["٢", "شوف المسار كله", "مراحل مرئية: إيه اللي هتتعلمه في كل مرحلة وابنه اللي هتعرف تعمله بعدها."],
            ["٣", "اختار مصادرك", "كل مرحلة فيها مصادر كتير لنفس الحاجة — يوتيوب، كورس، كتاب، مقالة. إنت تختار."],
            ["٤", "خطة على وقتك", "تقسم المرحلة على أيامك، يوم ورا يوم، لحد المشروع."],
          ].map(([n, t, d]) => (
            <div className="howcard" key={t}>
              <span className="howcard__num">{n}</span>
              <div className="howcard__title">{t}</div>
              <div className="howcard__text">{d}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="sources">
        <div className="sources__inner">
          <div className="sec--center">
            <h2 className="sec__title">مصادر حقيقية، متجمّعة في مكان واحد</h2>
            <p className="sec__sub">
              مش لينكات مبعترة. كل مرحلة فيها المصادر اللي بتعلمها، مصنّفة بالنوع واللغة والوقت.
            </p>
          </div>

          <div className="sources__grid">
            <div>
              <div className="bullets">
                {[
                  ["إنت اللي تختار", "مش كل الناس بتتعلم بنفس الطريقة. اختار مصدرك، وغيّره وقت ما تحب."],
                  ["مصنّف بالوقت", "كل مصدر مكتوب جنبه وقته: ١٠ دقايق ولا ٤ ساعات، عشان تعرف تدخله إمتى."],
                  ["مراجع قبل ما ينزل", "المصادر بتتراجع وبتتعتمد قبل ما تظهر في المسار."],
                ].map(([t, d]) => (
                  <div className="bullet" key={t}>
                    <span className="bullet__check">
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M1.5 5.4 3.9 7.8 8.5 2.4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <div>
                      <div className="bullet__title">{t}</div>
                      <div className="bullet__text">{d}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="chips">
                {["يوتيوب", "كورسات", "كتب", "مقالات", "تمارين", "مشاريع"].map((c, i) => (
                  <span className={i === 0 ? "chip chip--on" : "chip"} key={c}>{c}</span>
                ))}
              </div>
            </div>

            <div className="srccard">
              <div className="srccard__head">
                <span className="srccard__title">المرحلة ٢ · SQL</span>
                <span className="srccard__count">٦ مصادر · ٧ ساعات</span>
              </div>
              <div className="srcrow srcrow--peach">
                <span className="srcrow__tag">يوتيوب</span>
                <span className="srcrow__title">دورة SQL كاملة — عربي</span>
                <span className="srcrow__time">٤ ساعات</span>
              </div>
              <div className="srcrow">
                <span className="srcrow__tag">كتاب</span>
                <span className="srcrow__title">SQL Practice — الفصل ٢</span>
                <span className="srcrow__time">٤٠ صفحة</span>
              </div>
              <div className="srcrow">
                <span className="srcrow__tag">كورس</span>
                <span className="srcrow__title">Databases 101 — إنجليزي</span>
                <span className="srcrow__time">ساعتين</span>
              </div>
              <div className="srcrow">
                <span className="srcrow__tag">مقالة</span>
                <span className="srcrow__title">إزاي تكتب أول Query</span>
                <span className="srcrow__time">١٠ دقايق</span>
              </div>
              <div className="srcrow">
                <span className="srcrow__tag">تمرين</span>
                <span className="srcrow__title">١٠ سؤال على المرحلة</span>
                <span className="srcrow__time">٣٠ دقيقة</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="proof">
        <h2 className="sec__title">مش بتتفرج وخلاص</h2>
        <p className="sec__sub">كل مرحلة عليها مشروع صغير، ومراجع بيقولك رأيه.</p>
        <div className="proof__grid">
          {[
            ["سلم مشروعك", "لينك، ملف، فيديو، أو نص — زي ما يريحك."],
            ["حد بيراجعه", "بيتشيك على معايير المرحلة، وبيسيبلك ملاحظات."],
            ["اتقبل أو محتاج تعديل", "لو محتاج تعديل، بتعرف إيه بالظبط الناقص وترجع تسلم تاني."],
            ["شارة + شهادة", "شارة على كل مرحلة، وشهادة على المسار كله في ملفك."],
          ].map(([t, d]) => (
            <div className="proofcard" key={t}>
              <span className="proofcard__icon">
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6.3 4.6 8.9 10 3" stroke="#33200f" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div className="proofcard__title">{t}</div>
              <div className="proofcard__text">{d}</div>
            </div>
          ))}
        </div>
      </section>


      <section className="faq">
        <div className="sec--center">
          <h2 className="sec__title">أسئلة شائعة</h2>
          <p className="sec__sub">إجاباتها من سلوك التطبيق نفسه.</p>
        </div>
        <div className="faq__list">
          {[
            ["إيه الفرق بين المسار والمرحلة؟", "المسار كله مراحل ورا بعض، وكل مرحلة فيها مصادرها وأسئلتها وكويزها، ولما تخلصها اللي بعدها بيفتح."],
            ["أقدر أغيّر مصدر المرحلة؟", "أيوه، من «غيّر المصادر» في صفحة المرحلة، وتختار مصدر تاني لنفس المرحلة."],
            ["والمصدر اللي مش متقسم أجزاء؟", "وقته بيتقسم على وقتك اليومي وقت ما الخطة بتتبني، فبتلاقي جلسة كل يوم."],
            ["الأسئلة اللي بعد الفيديو إجبارية؟", "لأ، بتظهر تحت الفيديو بعد الجزء اللي خلصته، وتقدر تكمّل من غيرها."],
            ["أقدر أغيّر وقتي في اليوم؟", "أيوه، من «عدل وقتك» في صفحة المسار، والخطة بتتبني على الوقت الجديد."],
          ].map(([q, a]) => (
            <details className="faq__item" key={q}>
              <summary className="faq__q">{q}</summary>
              <p className="faq__a">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <h2 className="cta-band__title">ابدأ من النهاردة</h2>
        <Link href="/signup" className="btn btn--primary hero__btn">ابدأ مجانًا</Link>
      </section>

      <footer className="site-foot">
        <div>
          <Brand />
          <div className="site-foot__tag">اتعلم لوحدك، ومعاك طريق.</div>
        </div>
        <div className="site-foot__links">
          <Link href="/">الرئيسية</Link>
          <Link href="/login">دخول</Link>
          <Link href="/signup">تسجيل حساب</Link>
          <Link href="/terms">شروط الاستخدام</Link>
          <Link href="/privacy">سياسة الخصوصية</Link>
        </div>
        <div className="site-foot__copy">© ٢٠٢٦ بوصلـة. كل الحقوق محفوظة.</div>
      </footer>
    </main>
  );
}
