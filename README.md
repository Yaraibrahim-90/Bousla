# بوصلة — المرحلة 0

مشروع Next.js (PWA) بنفس شكل الشاشات. الشاشات الحالية شكل بس، من غير داتا حقيقية.

## الحسابات المطلوبة (كلها مجانية)
1. **GitHub** — github.com (تحفظي فيه الكود)
2. **Vercel** — vercel.com (سجّلي بحساب GitHub، هو اللي هينشر الموقع)
3. **Supabase** — supabase.com (قاعدة البيانات + تسجيل الدخول) — هنحتاجه في المرحلة 1
4. **Google Cloud** — console.cloud.google.com ← فعّلي YouTube Data API v3 واعملي API key — هنحتاجه في المرحلة 3

## تشغيل على جهازك
```
npm install
npm run dev
```
افتحي http://localhost:3000 (وجرّبي /components-preview).

## النشر
ارفعي المشروع على GitHub ← في Vercel اضغطي Import ← Deploy.

## الهيكل
- `app/` الصفحات: `/` ترحيب، `/signup`، `(app)/home|tech|languages|discovery|profile` (فيها الشريط السفلي)
- `components/` المكونات المشتركة (ui.tsx, TabBar.tsx)
- `app/globals.css` ألوان وأنماط الشاشات
- `content/` هنحط فيه ملفات المجالات (JSON) في المرحلة 1

## قواعد الأمان
- المفاتيح السرية (`YOUTUBE_API_KEY`) في `.env.local` فقط، ومتترفعش على GitHub.
- كل جدول في Supabase يتفعّل عليه RLS.
- أي JSON بيتلزق من المستخدم يتعامل كغير موثوق (فحص شكل + روابط http/https بس).

## ربط Supabase (التسجيل وحفظ التقدّم)
1. في supabase.com اعملي New project (اسم: bousla، اختاري أقرب منطقة، وسجّلي باسوورد قاعدة البيانات).
2. SQL Editor ← New query ← الصقي محتوى `supabase/schema.sql` ← Run.
3. Authentication ← Providers ← Email ← اقفلي "Confirm email" (للتجربة بس).
4. Project Settings ← API ← انسخي Project URL و anon public key.
5. انسخي `.env.example` باسم `.env.local` وحطي القيمتين، وأعيدي `npm run dev`.
(الـ anon key عادي يتحط في الكلاينت، الأمان من الـ RLS. أما service_role key فمتحطيهوش في أي مكان.)

## إضافة مصادر (أدمن)
1. شغّلي `supabase/003_sources.sql` في SQL Editor، وبعدها شغّلي آخر سطر فيه (insert into admins) بإيميلك.
2. حطي المفتاح في `.env.local`: `YOUTUBE_API_KEY=...` (والمشروع يتعمل له restart).
3. افتحي `/admin/sources` وأضيفي مصادر. الطالب بيشوفها في: تقني ← المرحلة ← المصادر.

## ترتيب تشغيل ملفات SQL (مرة واحدة، بالترتيب)
schema.sql ← 002_discovery.sql ← 003_sources.sql (+ سطر الأدمن) ← 004_plans.sql ← 005_source_meta.sql ← 006_catalog.sql ← 007_social.sql ← 008_courses.sql ← 009_quiz.sql

## المرحلة 10
- شغّلي `supabase/006_catalog.sql` ثم `007_social.sql` ثم `008_courses.sql` ثم `009_quiz.sql` في SQL Editor (لو لسه).
- جديد: الرئيسية وملفي بيانات حقيقية، اختيار شخصية، التحديات (من مرحلة أو حر) بلينك دعوة ولوحة ترتيب، المجموعات (أسئلة وردود وأعضاء)، وتعديل الخطة.
- اللينكات: `/c/كود` للتحدي، `/g/كود` للمجموعة.
