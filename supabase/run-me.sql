-- ============================================================
-- بوصلة - شغّل الملف ده مرة واحدة في SQL editor
-- Run this whole file once in the Supabase SQL editor.
-- Safe to run twice: every step is idempotent.
--
-- 1. schema: two defaults per stage (one Arabic, one English)
-- 2. seed: field + track + 9 stages + 18 sources + links
-- 3. three display columns on sources, filled verbatim
-- 4. both defaults true
-- ============================================================

-- 1) schema
-- Yara's rule: every stage carries TWO default sources, one Arabic and one English.
-- 01-schema.sql had:  create unique index one_default_per_stage on stage_sources (stage_id) where is_default;
-- which allows only one default per stage. This replaces it with one default per language per stage.

alter table stage_sources add column if not exists lang lang_code;

update stage_sources ss
   set lang = s.lang
  from sources s
 where s.id = ss.source_id
   and ss.lang is null;

-- keep the mirrored language in step with the source it points at
create or replace function stage_sources_set_lang() returns trigger
language plpgsql as $$
begin
  select s.lang into new.lang from sources s where s.id = new.source_id;
  return new;
end $$;

drop trigger if exists stage_sources_lang on stage_sources;
create trigger stage_sources_lang
  before insert or update of source_id on stage_sources
  for each row execute function stage_sources_set_lang();

alter table stage_sources alter column lang set not null;

drop index if exists one_default_per_stage;

create unique index if not exists one_default_per_lang
  on stage_sources (stage_id, lang) where is_default;


-- 2) seed
-- Bousla — بذرة مجال «تحليل البيانات»
-- ملف واحد: field + track + 9 مراحل + 18 مصدر + ربط المراحل بالمصادر
-- كل الأرقام في التعليقات هي اللي اتقرأت من صفحات يوتيوب في 29 ديسمبر 2026.
-- total_minutes = أقرب عدد صحيح للدقايق، والثواني الأصلية مكتوبة في تعليق كل مصدر.
-- ملاحظة مهمة: السكيما فيها unique index اسمه one_default_per_stage (default واحد لكل مرحلة)،
-- فالمصدر العربي هو الافتراضي والمصدر الإنجليزي بديل (is_default = false).
-- لو عايزة الاتنين افتراضي، لازم يتشال الـindex ده الأول.

begin;

-- 1) المجال
insert into fields (slug, name_ar, is_published, sort)
values ($q$data-analysis$q$, $q$تحليل البيانات$q$, true, 0)
on conflict (slug) do update set name_ar = excluded.name_ar, is_published = excluded.is_published;

-- 2) المسار
insert into tracks (field_id, slug, name_ar, summary_ar, is_published, sort)
select id, $q$data-analysis-from-zero$q$, $q$تحليل البيانات من الصفر$q$,
       $q$مسار واحد من أول شيت لحد مشروع كامل على GitHub: Excel، SQL، إحصاء، Power BI، Python، NumPy، pandas، Matplotlib، ثم مشروع. المصادر كلها فيديو مجاني، عربي وإنجليزي.$q$,
       true, 0
from fields where slug = $q$data-analysis$q$
on conflict (slug) do update set name_ar = excluded.name_ar, summary_ar = excluded.summary_ar, is_published = excluded.is_published;

-- 3) المراحل التسعة بالترتيب
with t as (select id from tracks where slug = $q$data-analysis-from-zero$q$),
v(ord, name_ar, why_ar, outcome_ar, project_brief_ar, est_minutes) as (values
  (1, $q$الأساسيات و Excel / Google Sheets$q$, $q$أغلب شغل الـjunior analyst بيحصل في شيت، والترتيب (سؤال → تجهيز → تنظيف → تحليل) بيتبني هنا قبل أي كود.$q$, $q$تاخد شيت مليان فوضى وتنظّمه، تعمل Pivot Tables ودوال أساسية، وتقول البيانات بترد على أنهي سؤال.$q$, $q$نظّف شيت مبيعات فيه تكرارات وخلايا فاضية، واعمل Pivot Table يجاوب على سؤال واحد محدد (أعلى 5 منتجات مبيعًا مثلًا).$q$, 381),
  (2, $q$SQL$q$, $q$لما الشيت بيقف عند حجم معيّن البيانات بتبقى في داتابيز، وده اللي بيفصل analyst عن حد بيعرف شيت بس.$q$, $q$تكتب SELECT / WHERE / JOIN / GROUP BY وتجيب وتجمّع داتا من أكتر من جدول.$q$, $q$اكتب 5 استعلامات على قاعدة بيانات جاهزة: إجمالي المبيعات لكل شهر، أفضل 10 عملاء، متوسط الطلب، JOIN بين جدولين، وsubquery.$q$, 181),
  (3, $q$الإحصاء الوصفي وأساسيات الاحتمالات$q$, $q$من غير إحصاء هتحسب أرقام من غير ما تستنتج، والـdashboard هيطلع شكله حلو ومفيهوش معنى.$q$, $q$توصف داتا (متوسط/وسيط/تشتت/outliers)، تقرا التوزيعات، وتفهم العينة واختبار الفروض على مستوى مبتدئ.$q$, $q$خد داتا فيها قيم شاذة وقيم ناقصة، واكتب صفحة واحدة: التوزيع، المتوسط والوسيط، والقيم الشاذة، وإيه اللي تعمله فيها.$q$, 47),
  (4, $q$التصوّر ولوحات المعلومات (Power BI)$q$, $q$أول حاجة صاحب الشغل بيشوفها هي الداشبورد، والـBI مش محتاج برمجة، فبييجي قبل Python.$q$, $q$تبني داشبورد كامل وتعرض نتيجة تحليل لحد غير تقني.$q$, $q$خد داتا خام واعمل داشبورد من صفحتين في Power BI: صفحة نظرة عامة وصفحة تفاصيل، مع فلتر تاريخ.$q$, 259),
  (5, $q$أساسيات Python$q$, $q$pandas وNumPy مكتبات بايثون، فمفيش تحليل من غير الأساسيات: الأنواع، النصوص، القوائم، القواميس، الحلقات، الدوال.$q$, $q$تكتب سكربت بايثون بسيط: متغيرات، شروط، حلقات، دوال، وتقرا وتكتب ملف.$q$, $q$اكتب سكربت بايثون يقرا قائمة أرقام من ملف، يحسب الإحصاءات الأساسية، ويطبع النتيجة، كله بدوال.$q$, 637),
  (6, $q$NumPy$q$, $q$pandas مبنية على NumPy، والـarray هي الوحدة اللي كل حاجة بتشتغل بيها.$q$, $q$تنشئ arrays، تعمل slicing وreshape وعمليات حسابية وإحصائية على مصفوفة.$q$, $q$حوّل قائمة أسعار لمصفوفة NumPy، احسب المتوسط والانحراف، واعمل slicing وreshape.$q$, 69),
  (7, $q$pandas$q$, $q$هي الأداة اللي بتحوّل ملف CSV أو جدول لداتافرين تفلتره وتجمّعه وتنضّفه.$q$, $q$تقرا CSV/Excel في DataFrame، تنضّف، تفلتر، تعمل groupby وتجمع، وتحفظ النتيجة.$q$, $q$حمّل ملف CSV، نضّفه، اعمل groupby على عمود تصنيف، وصدّر النتيجة لملف جديد.$q$, 294),
  (8, $q$Matplotlib$q$, $q$بعد ما تحلل، لازم تعرض؛ الرسم هو آخر خطوة في أي تحليل.$q$, $q$ترسم line/bar/pie/histogram/scatter وsubplots من داتا حقيقية.$q$, $q$ارسم من نفس الداتا 4 رسوم (line، bar، histogram، scatter) في subplots، واكتب تحت كل رسم جملة تقول هو بيوضح إيه.$q$, 144),
  (9, $q$مشروع كامل وبورتفوليو$q$, $q$حد هيشغّلك لازم يشوف شغل من سؤال لحد داشبورد، مش شهادات.$q$, $q$تعمل 1-2 مشروع كامل (سؤال → تنظيف → تحليل → رسم → تقرير) وتنشرهم.$q$, $q$مشروع كامل: سؤال → داتا → تنظيف → تحليل → رسم → 5 جمل نتيجة، ونشره على GitHub مع README.$q$, 959)
)
insert into stages (track_id, ord, name_ar, why_ar, outcome_ar, project_brief_ar, est_minutes)
select t.id, v.ord, v.name_ar, v.why_ar, v.outcome_ar, v.project_brief_ar, v.est_minutes
from t, v
on conflict (track_id, ord) do update set
  name_ar = excluded.name_ar, why_ar = excluded.why_ar, outcome_ar = excluded.outcome_ar,
  project_brief_ar = excluded.project_brief_ar, est_minutes = excluded.est_minutes;

-- 4) المصادر (18)
-- mazen_excel: قناة Mazen Analytics — 40.7 ألف مشترك — فيديو واحد — 22,847 ثانية — 183,982 مشاهدة — 18 يوليو 2026
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Excel for Data Analysis Bootcamp | من الصفر للاحتراف في مكان واحد$q$, $q$course$q$::source_type, $q$ar$q$::lang_code, $q$https://youtu.be/YL5sFhP4NL4$q$, $q$Mazen Analytics$q$, 381, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/YL5sFhP4NL4$q$ and s.title_ar = $q$Excel for Data Analysis Bootcamp | من الصفر للاحتراف في مكان واحد$q$);

-- luke_excel: قناة Luke Barousse — 689 ألف مشترك — فيديو واحد — 39,583 ثانية — 4,200,317 مشاهدة — 14 أكتوبر 2024
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Excel for Data Analytics - Full Course for Beginners$q$, $q$course$q$::source_type, $q$en$q$::lang_code, $q$https://youtu.be/pCJ15nGFgVg$q$, $q$Luke Barousse$q$, 660, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/pCJ15nGFgVg$q$ and s.title_ar = $q$Excel for Data Analytics - Full Course for Beginners$q$);

-- mazen_sql: قناة Mazen Analytics — 40.7 ألف مشترك — فيديو واحد — 10,868 ثانية — 78,179 مشاهدة — 30 يونيو 2026
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$تعلم SQL لتحليل البيانات من المبتدئ للاحتراف في 3 ساعات$q$, $q$course$q$::source_type, $q$ar$q$::lang_code, $q$https://youtu.be/0vyXvLDHskM$q$, $q$Mazen Analytics$q$, 181, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/0vyXvLDHskM$q$ and s.title_ar = $q$تعلم SQL لتحليل البيانات من المبتدئ للاحتراف في 3 ساعات$q$);

-- luke_sql: قناة Luke Barousse — 689 ألف مشترك — فيديو واحد — 14,921 ثانية — 1,984,574 مشاهدة — 11 مارس 2024
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$SQL for Data Analytics - Learn SQL in 4 Hours$q$, $q$course$q$::source_type, $q$en$q$::lang_code, $q$https://youtu.be/7mz73uXD9DA$q$, $q$Luke Barousse$q$, 249, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/7mz73uXD9DA$q$ and s.title_ar = $q$SQL for Data Analytics - Learn SQL in 4 Hours$q$);

-- mustafa_stats: قناة Mustafa Othman — 174 ألف مشترك — فيديو واحد — 2,844 ثانية — 172,082 مشاهدة (وبعده في نفس السلسلة: Probability 55,303 وInferential 41,184)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$الإحصاء لعلم البيانات (الإحصاء الوصفي) | Statistics for Data Science (Descriptive Statistics)$q$, $q$course$q$::source_type, $q$ar$q$::lang_code, $q$https://youtu.be/_VO9GSrKlYM$q$, $q$Mustafa Othman$q$, 47, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/_VO9GSrKlYM$q$ and s.title_ar = $q$الإحصاء لعلم البيانات (الإحصاء الوصفي) | Statistics for Data Science (Descriptive Statistics)$q$);

-- statquest: قناة StatQuest with Josh Starmer — 1.73 مليون مشترك — 62 فيديو — 38,820 ثانية — أول فيديو 1,224,027 مشاهدة (25 سبتمبر 2017)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Statistics Fundamentals$q$, $q$video_playlist$q$::source_type, $q$en$q$::lang_code, $q$https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9$q$, $q$StatQuest with Josh Starmer$q$, 647, true
where not exists (select 1 from sources s where s.url = $q$https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9$q$ and s.title_ar = $q$Statistics Fundamentals$q$);

-- khaled_pbi: قناة Khaled Shaaban | Learn Excel & Power BI — 59.1 ألف مشترك — 33 فيديو — 15,534 ثانية — أول فيديو 75,621 مشاهدة (24 مايو 2025)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$كورس Power BI بالعربى من الصفر إلى الاحتراف | Power BI Full Course in Arabic$q$, $q$video_playlist$q$::source_type, $q$ar$q$::lang_code, $q$https://www.youtube.com/playlist?list=PLX7gALGQvxQO7VibyE8dtSZ3nDDM_J3LE$q$, $q$Khaled Shaaban | Learn Excel & Power BI$q$, 259, true
where not exists (select 1 from sources s where s.url = $q$https://www.youtube.com/playlist?list=PLX7gALGQvxQO7VibyE8dtSZ3nDDM_J3LE$q$ and s.title_ar = $q$كورس Power BI بالعربى من الصفر إلى الاحتراف | Power BI Full Course in Arabic$q$);

-- luke_pbi: قناة Luke Barousse — 689 ألف مشترك — فيديو واحد — 30,271 ثانية — 1,823,213 مشاهدة — 11 يونيو 2025
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Power BI for Data Analytics - Full Course for Beginners$q$, $q$course$q$::source_type, $q$en$q$::lang_code, $q$https://youtu.be/FwjaHCVNBWA$q$, $q$Luke Barousse$q$, 505, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/FwjaHCVNBWA$q$ and s.title_ar = $q$Power BI for Data Analytics - Full Course for Beginners$q$);

-- elzero_basics: قناة Elzero Web School — 1.99 مليون مشترك — 80 فيديو (#001 → #080) — 38,244 ثانية — أول فيديو 3,443,913 مشاهدة (1 أبريل 2020)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Mastering Python - تعلم بايثون (#001 → #080)$q$, $q$video_playlist$q$::source_type, $q$ar$q$::lang_code, $q$https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs$q$, $q$Elzero Web School$q$, 637, true
where not exists (select 1 from sources s where s.url = $q$https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs$q$ and s.title_ar = $q$Mastering Python - تعلم بايثون (#001 → #080)$q$);

-- brocode_basics: قناة Bro Code — 3.48 مليون مشترك — المقطع المطلوب من الفيديو (00:00:00 → 05:14:22) = 18,862 ثانية — الفيديو كامل 43,200 ثانية و14,281,090 مشاهدة (20 أغسطس 2024)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Python Full Course for free (من 00:00:00 إلى 05:14:22)$q$, $q$course$q$::source_type, $q$en$q$::lang_code, $q$https://youtu.be/ix9cRaBkVe0$q$, $q$Bro Code$q$, 314, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/ix9cRaBkVe0$q$ and s.title_ar = $q$Python Full Course for free (من 00:00:00 إلى 05:14:22)$q$);

-- elzero_numpy: قناة Elzero Web School — 1.99 مليون مشترك — 8 فيديوهات (#142 → #149) — 4,126 ثانية — أول فيديو 139,056 مشاهدة (23 يوليو 2020)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Mastering Python — NumPy (#142 → #149)$q$, $q$video_playlist$q$::source_type, $q$ar$q$::lang_code, $q$https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs$q$, $q$Elzero Web School$q$, 69, true
where not exists (select 1 from sources s where s.url = $q$https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs$q$ and s.title_ar = $q$Mastering Python — NumPy (#142 → #149)$q$);

-- fcc_numpy: قناة freeCodeCamp.org — 12 مليون مشترك — فيديو واحد — 3,490 ثانية — 2,350,371 مشاهدة (7 أغسطس 2019) — وهو شرح Keith Galli منشور على freeCodeCamp
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Python NumPy Tutorial for Beginners$q$, $q$course$q$::source_type, $q$en$q$::lang_code, $q$https://youtu.be/QUT1VHiLmmI$q$, $q$freeCodeCamp.org$q$, 58, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/QUT1VHiLmmI$q$ and s.title_ar = $q$Python NumPy Tutorial for Beginners$q$);

-- ons_pandas: قناة Ons أنس — 14.3 ألف مشترك — فيديو واحد — 17,656 ثانية — 22,724 مشاهدة (21 فبراير 2022) — مفيش chapter list على الصفحة
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Pandas Crash Course in 5 hours || احترف مكتبة البانداس في 5 ساعات$q$, $q$course$q$::source_type, $q$ar$q$::lang_code, $q$https://youtu.be/upYyREb2xI8$q$, $q$Ons أنس$q$, 294, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/upYyREb2xI8$q$ and s.title_ar = $q$Pandas Crash Course in 5 hours || احترف مكتبة البانداس في 5 ساعات$q$);

-- keith_pandas: قناة Keith Galli — 258 ألف مشترك — فيديو واحد — 3,627 ثانية — 3,543,302 مشاهدة (25 أكتوبر 2018)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Complete Python Pandas Data Science Tutorial! (Reading CSV/Excel files, Sorting, Filtering, Groupby)$q$, $q$course$q$::source_type, $q$en$q$::lang_code, $q$https://youtu.be/vmEHCJofslg$q$, $q$Keith Galli$q$, 60, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/vmEHCJofslg$q$ and s.title_ar = $q$Complete Python Pandas Data Science Tutorial! (Reading CSV/Excel files, Sorting, Filtering, Groupby)$q$);

-- ons_mpl: قناة Ons أنس — 14.3 ألف مشترك — 7 فيديوهات (#1 → #7) — 8,666 ثانية — أول فيديو 31,211 مشاهدة (4 أكتوبر 2021) — الرابط هو الحلقة الأولى
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Matplotlib (#1 → #7)$q$, $q$video_playlist$q$::source_type, $q$ar$q$::lang_code, $q$https://youtu.be/9pot3wR0UKY$q$, $q$Ons أنس$q$, 144, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/9pot3wR0UKY$q$ and s.title_ar = $q$Matplotlib (#1 → #7)$q$);

-- corey_mpl: قناة Corey Schafer — 1.57 مليون مشترك — 10 فيديوهات (Part 1 → Part 10) — 12,821 ثانية — الجزء الأول 1,199,369 مشاهدة (10 يونيو 2019)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Matplotlib Tutorial (Part 1 → Part 10)$q$, $q$video_playlist$q$::source_type, $q$en$q$::lang_code, $q$https://youtu.be/UO98lJQ3QGI$q$, $q$Corey Schafer$q$, 214, true
where not exists (select 1 from sources s where s.url = $q$https://youtu.be/UO98lJQ3QGI$q$ and s.title_ar = $q$Matplotlib Tutorial (Part 1 → Part 10)$q$);

-- mustafa_projects: قناة Mustafa Othman — 174 ألف مشترك — 23 فيديو — 57,567 ثانية — أول فيديو 87,413 مشاهدة (4 أبريل 2021)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$مشاريع وتطبيقات عملية في علم وتحليل البيانات | Data Science & Analysis Case-studies$q$, $q$video_playlist$q$::source_type, $q$ar$q$::lang_code, $q$https://www.youtube.com/playlist?list=PLWd4nYaF_Vx7M4EDJzkiIgAvj3ZdJpSzM$q$, $q$Mustafa Othman$q$, 959, true
where not exists (select 1 from sources s where s.url = $q$https://www.youtube.com/playlist?list=PLWd4nYaF_Vx7M4EDJzkiIgAvj3ZdJpSzM$q$ and s.title_ar = $q$مشاريع وتطبيقات عملية في علم وتحليل البيانات | Data Science & Analysis Case-studies$q$);

-- alex_projects: قناة Alex The Analyst — 1.48 مليون مشترك — 10 فيديوهات — 30,397 ثانية — أول فيديو 2,566,866 مشاهدة (4 مايو 2021)
insert into sources (title_ar, type, lang, url, provider, total_minutes, is_free)
select $q$Data Analyst Portfolio Projects$q$, $q$video_playlist$q$::source_type, $q$en$q$::lang_code, $q$https://www.youtube.com/playlist?list=PLUaB-1hjhk8H48Pj32z4GZgGWyylqv85f$q$, $q$Alex The Analyst$q$, 507, true
where not exists (select 1 from sources s where s.url = $q$https://www.youtube.com/playlist?list=PLUaB-1hjhk8H48Pj32z4GZgGWyylqv85f$q$ and s.title_ar = $q$Data Analyst Portfolio Projects$q$);

-- 5) ربط المراحل بالمصادر (افتراضي عربي + بديل إنجليزي)
with v(ord, url, title_ar, is_default, sort) as (values
  (1, $q$https://youtu.be/YL5sFhP4NL4$q$, $q$Excel for Data Analysis Bootcamp | من الصفر للاحتراف في مكان واحد$q$, true, 0),
  (1, $q$https://youtu.be/pCJ15nGFgVg$q$, $q$Excel for Data Analytics - Full Course for Beginners$q$, false, 1),
  (2, $q$https://youtu.be/0vyXvLDHskM$q$, $q$تعلم SQL لتحليل البيانات من المبتدئ للاحتراف في 3 ساعات$q$, true, 0),
  (2, $q$https://youtu.be/7mz73uXD9DA$q$, $q$SQL for Data Analytics - Learn SQL in 4 Hours$q$, false, 1),
  (3, $q$https://youtu.be/_VO9GSrKlYM$q$, $q$الإحصاء لعلم البيانات (الإحصاء الوصفي) | Statistics for Data Science (Descriptive Statistics)$q$, true, 0),
  (3, $q$https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9$q$, $q$Statistics Fundamentals$q$, false, 1),
  (4, $q$https://www.youtube.com/playlist?list=PLX7gALGQvxQO7VibyE8dtSZ3nDDM_J3LE$q$, $q$كورس Power BI بالعربى من الصفر إلى الاحتراف | Power BI Full Course in Arabic$q$, true, 0),
  (4, $q$https://youtu.be/FwjaHCVNBWA$q$, $q$Power BI for Data Analytics - Full Course for Beginners$q$, false, 1),
  (5, $q$https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs$q$, $q$Mastering Python - تعلم بايثون (#001 → #080)$q$, true, 0),
  (5, $q$https://youtu.be/ix9cRaBkVe0$q$, $q$Python Full Course for free (من 00:00:00 إلى 05:14:22)$q$, false, 1),
  (6, $q$https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs$q$, $q$Mastering Python — NumPy (#142 → #149)$q$, true, 0),
  (6, $q$https://youtu.be/QUT1VHiLmmI$q$, $q$Python NumPy Tutorial for Beginners$q$, false, 1),
  (7, $q$https://youtu.be/upYyREb2xI8$q$, $q$Pandas Crash Course in 5 hours || احترف مكتبة البانداس في 5 ساعات$q$, true, 0),
  (7, $q$https://youtu.be/vmEHCJofslg$q$, $q$Complete Python Pandas Data Science Tutorial! (Reading CSV/Excel files, Sorting, Filtering, Groupby)$q$, false, 1),
  (8, $q$https://youtu.be/9pot3wR0UKY$q$, $q$Matplotlib (#1 → #7)$q$, true, 0),
  (8, $q$https://youtu.be/UO98lJQ3QGI$q$, $q$Matplotlib Tutorial (Part 1 → Part 10)$q$, false, 1),
  (9, $q$https://www.youtube.com/playlist?list=PLWd4nYaF_Vx7M4EDJzkiIgAvj3ZdJpSzM$q$, $q$مشاريع وتطبيقات عملية في علم وتحليل البيانات | Data Science & Analysis Case-studies$q$, true, 0),
  (9, $q$https://www.youtube.com/playlist?list=PLUaB-1hjhk8H48Pj32z4GZgGWyylqv85f$q$, $q$Data Analyst Portfolio Projects$q$, false, 1)
)
insert into stage_sources (stage_id, source_id, is_default, sort)
select st.id, s.id, v.is_default, v.sort
from v
join tracks tr on tr.slug = $q$data-analysis-from-zero$q$
join stages st on st.track_id = tr.id and st.ord = v.ord
join sources s on s.url = v.url and s.title_ar = v.title_ar
on conflict (stage_id, source_id) do update set is_default = excluded.is_default, sort = excluded.sort;

commit;

-- تحقّق سريع بعد التشغيل
select (select count(*) from stages st join tracks t on t.id = st.track_id where t.slug = $q$data-analysis-from-zero$q$) as stages,
       (select count(*) from sources) as sources,
       (select count(*) from stage_sources ss join stages st on st.id = ss.stage_id join tracks t on t.id = st.track_id where t.slug = $q$data-analysis-from-zero$q$) as links;

-- ---------------------------------------------------------------------------
-- لو عايزة المصدرين (العربي والإنجليزي) الاتنين is_default = true:
-- السكيما فيها unique index اسمه one_default_per_stage بيمنع أكتر من default واحد
-- لكل مرحلة، فلازم يتشال الأول، وبعدها:
--
--   drop index if exists one_default_per_stage;
--   update stage_sources ss set is_default = true
--   from stages st
--   join tracks t on t.id = st.track_id
--   where ss.stage_id = st.id and t.slug = 'data-analysis-from-zero';
--
-- من غير ما تشيلي الـindex، الإدخال هيفشل بـduplicate key.
-- ---------------------------------------------------------------------------


-- 3) source labels
-- Three display-only columns on sources: the strings Yara reads on a source card.
-- Filled from the comment line above each source in 02-data-analysis-seed.sql, verbatim.
-- They are display strings, not numbers to calculate with.

alter table sources add column if not exists subs_label   text;
alter table sources add column if not exists views_label  text;
alter table sources add column if not exists videos_label text;


update sources set subs_label = $q$40.7 ألف مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$183,982 مشاهدة$q$
 where url = $q$https://youtu.be/YL5sFhP4NL4$q$ and title_ar = $q$Excel for Data Analysis Bootcamp | من الصفر للاحتراف في مكان واحد$q$;  -- mazen_excel

update sources set subs_label = $q$689 ألف مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$4,200,317 مشاهدة$q$
 where url = $q$https://youtu.be/pCJ15nGFgVg$q$ and title_ar = $q$Excel for Data Analytics - Full Course for Beginners$q$;  -- luke_excel

update sources set subs_label = $q$40.7 ألف مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$78,179 مشاهدة$q$
 where url = $q$https://youtu.be/0vyXvLDHskM$q$ and title_ar = $q$تعلم SQL لتحليل البيانات من المبتدئ للاحتراف في 3 ساعات$q$;  -- mazen_sql

update sources set subs_label = $q$689 ألف مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$1,984,574 مشاهدة$q$
 where url = $q$https://youtu.be/7mz73uXD9DA$q$ and title_ar = $q$SQL for Data Analytics - Learn SQL in 4 Hours$q$;  -- luke_sql

update sources set subs_label = $q$174 ألف مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$172,082 مشاهدة$q$
 where url = $q$https://youtu.be/_VO9GSrKlYM$q$ and title_ar = $q$الإحصاء لعلم البيانات (الإحصاء الوصفي) | Statistics for Data Science (Descriptive Statistics)$q$;  -- mustafa_stats

update sources set subs_label = $q$1.73 مليون مشترك$q$, videos_label = $q$62 فيديو$q$, views_label = $q$1,224,027 مشاهدة$q$
 where url = $q$https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9$q$ and title_ar = $q$Statistics Fundamentals$q$;  -- statquest

update sources set subs_label = $q$59.1 ألف مشترك$q$, videos_label = $q$33 فيديو$q$, views_label = $q$75,621 مشاهدة$q$
 where url = $q$https://www.youtube.com/playlist?list=PLX7gALGQvxQO7VibyE8dtSZ3nDDM_J3LE$q$ and title_ar = $q$كورس Power BI بالعربى من الصفر إلى الاحتراف | Power BI Full Course in Arabic$q$;  -- khaled_pbi

update sources set subs_label = $q$689 ألف مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$1,823,213 مشاهدة$q$
 where url = $q$https://youtu.be/FwjaHCVNBWA$q$ and title_ar = $q$Power BI for Data Analytics - Full Course for Beginners$q$;  -- luke_pbi

update sources set subs_label = $q$1.99 مليون مشترك$q$, videos_label = $q$80 فيديو$q$, views_label = $q$3,443,913 مشاهدة$q$
 where url = $q$https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs$q$ and title_ar = $q$Mastering Python - تعلم بايثون (#001 → #080)$q$;  -- elzero_basics

update sources set subs_label = $q$3.48 مليون مشترك$q$, videos_label = null, views_label = $q$14,281,090 مشاهدة$q$
 where url = $q$https://youtu.be/ix9cRaBkVe0$q$ and title_ar = $q$Python Full Course for free (من 00:00:00 إلى 05:14:22)$q$;  -- brocode_basics

update sources set subs_label = $q$1.99 مليون مشترك$q$, videos_label = $q$8 فيديوهات$q$, views_label = $q$139,056 مشاهدة$q$
 where url = $q$https://www.youtube.com/playlist?list=PLDoPjvoNmBAyE_gei5d18qkfIe-Z8mocs$q$ and title_ar = $q$Mastering Python — NumPy (#142 → #149)$q$;  -- elzero_numpy

update sources set subs_label = $q$12 مليون مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$2,350,371 مشاهدة$q$
 where url = $q$https://youtu.be/QUT1VHiLmmI$q$ and title_ar = $q$Python NumPy Tutorial for Beginners$q$;  -- fcc_numpy

update sources set subs_label = $q$14.3 ألف مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$22,724 مشاهدة$q$
 where url = $q$https://youtu.be/upYyREb2xI8$q$ and title_ar = $q$Pandas Crash Course in 5 hours || احترف مكتبة البانداس في 5 ساعات$q$;  -- ons_pandas

update sources set subs_label = $q$258 ألف مشترك$q$, videos_label = $q$فيديو واحد$q$, views_label = $q$3,543,302 مشاهدة$q$
 where url = $q$https://youtu.be/vmEHCJofslg$q$ and title_ar = $q$Complete Python Pandas Data Science Tutorial! (Reading CSV/Excel files, Sorting, Filtering, Groupby)$q$;  -- keith_pandas

update sources set subs_label = $q$14.3 ألف مشترك$q$, videos_label = $q$7 فيديوهات$q$, views_label = $q$31,211 مشاهدة$q$
 where url = $q$https://youtu.be/9pot3wR0UKY$q$ and title_ar = $q$Matplotlib (#1 → #7)$q$;  -- ons_mpl

update sources set subs_label = $q$1.57 مليون مشترك$q$, videos_label = $q$10 فيديوهات$q$, views_label = $q$1,199,369 مشاهدة$q$
 where url = $q$https://youtu.be/UO98lJQ3QGI$q$ and title_ar = $q$Matplotlib Tutorial (Part 1 → Part 10)$q$;  -- corey_mpl

update sources set subs_label = $q$174 ألف مشترك$q$, videos_label = $q$23 فيديو$q$, views_label = $q$87,413 مشاهدة$q$
 where url = $q$https://www.youtube.com/playlist?list=PLWd4nYaF_Vx7M4EDJzkiIgAvj3ZdJpSzM$q$ and title_ar = $q$مشاريع وتطبيقات عملية في علم وتحليل البيانات | Data Science & Analysis Case-studies$q$;  -- mustafa_projects

update sources set subs_label = $q$1.48 مليون مشترك$q$, videos_label = $q$10 فيديوهات$q$, views_label = $q$2,566,866 مشاهدة$q$
 where url = $q$https://www.youtube.com/playlist?list=PLUaB-1hjhk8H48Pj32z4GZgGWyylqv85f$q$ and title_ar = $q$Data Analyst Portfolio Projects$q$;  -- alex_projects


-- brocode_basics: its comment has no "N فيديو" phrase (it describes one trimmed segment),
-- so videos_label is left null there on purpose rather than inventing a string.

-- 4) both defaults true: one Arabic, one English per stage
update stage_sources ss set is_default = true
from stages st
join tracks t on t.id = st.track_id
where ss.stage_id = st.id and t.slug = 'data-analysis-from-zero';

-- تحقّق
select (select count(*) from fields)  as fields,
       (select count(*) from tracks)  as tracks,
       (select count(*) from stages)  as stages,
       (select count(*) from sources) as sources,
       (select count(*) from stage_sources) as links,
       (select count(*) from stage_sources where is_default) as defaults;
