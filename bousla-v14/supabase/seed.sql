-- Bousla — batch 1 seed (demo content + test users)
-- Run once in Supabase -> SQL Editor. Safe to re-run: every insert is guarded.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- test users
-- student (demo, already mid-track): bousla.student@bousla.app / BouslaTest2026!
-- student (empty, for walking the flow): bousla.flow@bousla.app / BouslaTest2026!
-- admin (Yara's test admin):           bousla.admin@bousla.app  / BouslaAdmin2026!
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated',
   'bousla.student@bousla.app', crypt('BouslaTest2026!', gen_salt('bf')), now(), now(), now(),
   '{"provider":"email","providers":["email"]}', '{"name":"ياسمين"}', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '33333333-3333-4333-8333-333333333333', 'authenticated', 'authenticated',
   'bousla.flow@bousla.app', crypt('BouslaTest2026!', gen_salt('bf')), now(), now(), now(),
   '{"provider":"email","providers":["email"]}', '{"name":"تجربة"}', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-4222-8222-222222222222', 'authenticated', 'authenticated',
   'bousla.admin@bousla.app', crypt('BouslaAdmin2026!', gen_salt('bf')), now(), now(), now(),
   '{"provider":"email","providers":["email"]}', '{"name":"يارة"}', '', '', '', '')
on conflict (id) do nothing;

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
values
  (gen_random_uuid(), '11111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'email',
   '{"sub":"11111111-1111-4111-8111-111111111111","email":"bousla.student@bousla.app"}', now(), now(), now()),
  (gen_random_uuid(), '33333333-3333-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'email',
   '{"sub":"33333333-3333-4333-8333-333333333333","email":"bousla.flow@bousla.app"}', now(), now(), now()),
  (gen_random_uuid(), '22222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'email',
   '{"sub":"22222222-2222-4222-8222-222222222222","email":"bousla.admin@bousla.app"}', now(), now(), now())
on conflict do nothing;

update profiles set role = 'admin', name = coalesce(name, 'يارة') where id = '22222222-2222-4222-8222-222222222222';
update profiles set name = 'ياسمين', daily_minutes = 30, days_per_week = 5 where id = '11111111-1111-4111-8111-111111111111';

-- ---------------------------------------------------------------- fields
insert into fields (slug, name_ar, icon, color, sort) values
  ('data-analysis',     'تحليل البيانات',    'chart',  '#F7E7CE', 1),
  ('python',            'بايثون',            'code',   '#DCEDE7', 2),
  ('uiux',              'UI/UX',             'layout', '#F7E0DE', 3),
  ('digital-marketing', 'التسويق الرقمي',    'megaphone', '#F7E7CE', 4),
  ('ai',                'الذكاء الاصطناعي',  'brain',  '#DCEDE7', 5)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- tracks
insert into tracks (field_id, slug, name_ar, summary_ar, sort)
select f.id, v.slug, v.name_ar, v.summary_ar, v.sort
from (values
  ('data-analysis', 'data-analysis-core', 'تحليل البيانات', 'من Excel لـ Python لـ SQL، وتخرج بمشروع تحليل كامل.', 1),
  ('python',        'python-core',        'بايثون', 'أساسيات اللغة، وبعدها مشاريع صغيرة كل مرحلة.', 2),
  ('uiux',          'uiux-core',          'UI/UX', 'من مبادئ التصميم للـ Prototype.', 3),
  ('digital-marketing', 'marketing-core', 'التسويق الرقمي', 'المحتوى، الحملات، والقياس.', 4),
  ('ai',            'ai-core',            'الذكاء الاصطناعي', 'مقدمة عملية، بيانات، وموديلات.', 5)
) as v(field_slug, slug, name_ar, summary_ar, sort)
join fields f on f.slug = v.field_slug
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- stages (data analysis: 6)
insert into stages (track_id, ord, name_ar, why_ar, outcome_ar, project_brief_ar, project_criteria, est_minutes)
select t.id, v.ord, v.name_ar, v.why_ar, v.outcome_ar, v.brief, v.criteria::jsonb, v.est
from (values
  (1, 'الأساسيات: Excel وجداول البيانات',
   'المرحلة دي متبنية على أساسيات اكسل اللي خلصتها — مش محتاجة أي حاجة تانية.',
   'تتعامل مع الجداول قبل أي كود.',
   'ارفع ملف Excel فيه داتا حقيقية، مع ٣ ملاحظات عن المشاكل اللي لقيتها.',
   '["الملف مرفوع ويفتح من غير أخطاء","فيه ٣ ملاحظات مكتوبة عن جودة الداتا","الأعمدة كلها ليه عنوان واضح"]', 240),
  (2, 'تنظيف البيانات بـPython',
   'مبنية على أساسيات اكسل اللي خلصتها — مش محتاجة أي حاجة تانية.',
   'تنظّف أي داتا تسحبها بجوجل وتطلع تقرير أو لوحة معلومات.',
   'نضّف داتاسِت حقيقية بـpandas وارفع النوتبوك مع ملاحظة باللي عملته.',
   '["النوتبوك بيشتغل من أوله لآخره","القيم الناقصة والمكررة اتعالجت","الأعمدة كلها بالنوع الصح","فيه ملاحظة مكتوبة بكل خطوة"]', 270),
  (3, 'SQL وقواعد البيانات',
   'يفتح بعد ما تخلص المرحلة ٢.',
   'تكتب استعلامات وتجيب اللي محتاجه من قاعدة بيانات.',
   'اكتب ٥ استعلامات على قاعدة بيانات حقيقية وارفع ملف SQL.',
   '["الاستعلامات كلها بتشتغل","فيه JOIN واحد على الأقل","فيه GROUP BY مع تجميع"]', 300),
  (4, 'التحليل والتمثيل',
   'يفتح بعد المرحلة ٣.',
   'تطلع من الأرقام لاستنتاج واضح.',
   'لوحة فيها ٣ رسومات وملاحظة بالاستنتاج.',
   '["٣ رسومات على الأقل","كل رسمة ليها عنوان وشرح","الاستنتاج مكتوب في ٥ سطور"]', 240),
  (5, 'التقارير ولوحات المعلومات',
   'يفتح بعد المرحلة ٤.',
   'تعرض شغلك لغيرك بشكل يفهمه.',
   'تقرير صفحة واحدة على شكل PDF.',
   '["التقرير صفحة واحدة","فيه رقم واحد أساسي واضح","الخلاصة في أول التقرير"]', 180),
  (6, 'مشروع نهائي',
   'يفتح بعد المرحلة ٥.',
   'تطلع بمشروع تحليل كامل تحطه في بورتفوليو.',
   'مشروع تحليل كامل من الداتا للاستنتاج.',
   '["داتا حقيقية ومصدرها مكتوب","خطوات التنظيف موثقة","الاستنتاج مبني على الأرقام"]', 300)
) as v(ord, name_ar, why_ar, outcome_ar, brief, criteria, est)
join tracks t on t.slug = 'data-analysis-core'
on conflict (track_id, ord) do nothing;

-- other tracks: 3 stages each
insert into stages (track_id, ord, name_ar, why_ar, outcome_ar, project_brief_ar, project_criteria, est_minutes)
select t.id, v.ord, v.name_ar, null, v.outcome_ar, null, '[]'::jsonb, 180
from tracks t
join (values
  ('python-core', 1, 'الأساسيات', 'تكتب برنامج صغير من أولها لآخرها.'),
  ('python-core', 2, 'الدوال والملفات', 'تقرا ملف وتعالجه بكود.'),
  ('python-core', 3, 'مشروع صغير', 'مشروع بيشتغل لوحده.'),
  ('uiux-core', 1, 'مبادئ التصميم', 'تعرف ليه تصميم شكله حلو.'),
  ('uiux-core', 2, 'Figma', 'تعمل شاشة كاملة.'),
  ('uiux-core', 3, 'Prototype', 'بروتوتايب بيتنقر.'),
  ('marketing-core', 1, 'مبادئ', 'تفهم قنوات التسويق.'),
  ('marketing-core', 2, 'محتوى', 'تكتب محتوى بيجيب نتيجة.'),
  ('marketing-core', 3, 'حملات', 'حملة كاملة بقياس.'),
  ('ai-core', 1, 'مقدمة', 'تفهم الذكاء الاصطناعي بيشتغل إزاي.'),
  ('ai-core', 2, 'بيانات', 'تجهز داتا لموديل.'),
  ('ai-core', 3, 'موديل', 'تدرب موديل بسيط.')
) as v(track_slug, ord, name_ar, outcome_ar) on v.track_slug = t.slug
on conflict (track_id, ord) do nothing;

-- ---------------------------------------------------------------- sources
insert into sources (title_ar, type, lang, level, url, provider, total_minutes, is_free)
select v.title_ar, v.type::source_type, v.lang::lang_code, v.level, v.url, v.provider, v.total_minutes, v.is_free
from (values
  ('Python for Data Analysis', 'video_playlist', 'en', 'مبتدئ', 'https://www.youtube.com/playlist?list=PL0l2bZb2z0k9', 'يوتيوب', 266, true),
  ('تنظيف البيانات بالعربي — قناة الزيرو', 'video_playlist', 'ar', 'مبتدئ', 'https://www.youtube.com/playlist?list=PL0l2bZb2z0k8', 'يوتيوب', 320, true),
  ('Data Cleaning with pandas (Coursera)', 'course', 'en', 'مبتدئ', 'https://www.coursera.org/learn/data-cleaning-pandas', 'كورسيرا', 360, false),
  ('الكتاب — Python for Data Analysis', 'book', 'en', 'متوسط', 'https://wesmckinney.com/book/', 'كتاب', 1260, true),
  ('دورة أكاديمية حسوب — تحليل البيانات', 'course', 'ar', 'مبتدئ', 'https://academy.hsoub.com/data-analysis', 'أكاديمية حسوب', 300, false),
  ('pandas Cheat Sheet + تمارين', 'site', 'en', 'مبتدئ', 'https://pandas.pydata.org/docs/user_guide/10min.html', 'موقع', 60, true),
  ('أساسيات Excel للتحليل', 'video_playlist', 'ar', 'مبتدئ', 'https://www.youtube.com/playlist?list=PL0l2bZb2z0k7', 'يوتيوب', 240, true),
  ('SQL للمبتدئين — قناة الزيرو', 'video_playlist', 'ar', 'مبتدئ', 'https://www.youtube.com/playlist?list=PL0l2bZb2z0k6', 'يوتيوب', 300, true)
) as v(title_ar, type, lang, level, url, provider, total_minutes, is_free)
where not exists (select 1 from sources s where s.title_ar = v.title_ar);

-- ---------------------------------------------------------------- parts
insert into source_parts (source_id, ord, title, minutes)
select s.id, v.ord, v.title, v.minutes
from (values
  ('Python for Data Analysis', 1, 'الجزء ١: قراءة الملفات', 20),
  ('Python for Data Analysis', 2, 'الجزء ٢: القيم الناقصة', 35),
  ('Python for Data Analysis', 3, 'الجزء ٣: الأنواع والتواريخ', 40),
  ('Python for Data Analysis', 4, 'الجزء ٤: التكرار والتنظيف', 30),
  ('Python for Data Analysis', 5, 'الجزء ٥: الدمج والتجميع', 25),
  ('Python for Data Analysis', 6, 'الجزء ٦: التواريخ والمجموعات', 28),
  ('Python for Data Analysis', 7, 'الجزء ٧: التصدير والتقارير', 32),
  ('Python for Data Analysis', 8, 'الجزء ٨: تمرين على داتا حقيقية', 30),
  ('Python for Data Analysis', 9, 'الجزء ٩: مراجعة', 26),
  ('تنظيف البيانات بالعربي — قناة الزيرو', 1, 'الجزء ١: مقدمة وتحميل الداتا', 40),
  ('تنظيف البيانات بالعربي — قناة الزيرو', 2, 'الجزء ٢: القيم الفاضية', 45),
  ('تنظيف البيانات بالعربي — قناة الزيرو', 3, 'الجزء ٣: الأنواع', 50),
  ('تنظيف البيانات بالعربي — قناة الزيرو', 4, 'الجزء ٤: التكرار', 45),
  ('تنظيف البيانات بالعربي — قناة الزيرو', 5, 'الجزء ٥: الدمج', 50),
  ('تنظيف البيانات بالعربي — قناة الزيرو', 6, 'الجزء ٦: التمرين', 45),
  ('تنظيف البيانات بالعربي — قناة الزيرو', 7, 'الجزء ٧: الخلاصة', 45),
  ('Data Cleaning with pandas (Coursera)', 1, 'الوحدة ١: pandas الأساسيات', 90),
  ('Data Cleaning with pandas (Coursera)', 2, 'الوحدة ٢: التنظيف', 90),
  ('Data Cleaning with pandas (Coursera)', 3, 'الوحدة ٣: المشروع', 180),
  ('الكتاب — Python for Data Analysis', 1, 'الفصل ٧: تنظيف الداتا', 210),
  ('الكتاب — Python for Data Analysis', 2, 'الفصل ٨: إعادة التشكيل', 210),
  ('دورة أكاديمية حسوب — تحليل البيانات', 1, 'المحاضرة ١', 60),
  ('دورة أكاديمية حسوب — تحليل البيانات', 2, 'المحاضرة ٢', 60),
  ('دورة أكاديمية حسوب — تحليل البيانات', 3, 'المحاضرة ٣', 60),
  ('دورة أكاديمية حسوب — تحليل البيانات', 4, 'المحاضرة ٤', 60),
  ('دورة أكاديمية حسوب — تحليل البيانات', 5, 'المحاضرة ٥', 60),
  ('pandas Cheat Sheet + تمارين', 1, 'الـ Cheat Sheet', 20),
  ('pandas Cheat Sheet + تمارين', 2, 'تمارين', 40),
  ('أساسيات Excel للتحليل', 1, 'الجزء ١: الجداول', 40),
  ('أساسيات Excel للتحليل', 2, 'الجزء ٢: الدوال', 50),
  ('أساسيات Excel للتحليل', 3, 'الجزء ٣: Pivot', 50),
  ('أساسيات Excel للتحليل', 4, 'الجزء ٤: الرسومات', 50),
  ('أساسيات Excel للتحليل', 5, 'الجزء ٥: مشروع صغير', 50),
  ('SQL للمبتدئين — قناة الزيرو', 1, 'الجزء ١: SELECT', 40),
  ('SQL للمبتدئين — قناة الزيرو', 2, 'الجزء ٢: WHERE', 40),
  ('SQL للمبتدئين — قناة الزيرو', 3, 'الجزء ٣: JOIN', 60),
  ('SQL للمبتدئين — قناة الزيرو', 4, 'الجزء ٤: GROUP BY', 60),
  ('SQL للمبتدئين — قناة الزيرو', 5, 'الجزء ٥: تمرين', 100)
) as v(source_title, ord, title, minutes)
join sources s on s.title_ar = v.source_title
on conflict (source_id, ord) do nothing;

-- ---------------------------------------------------------------- stage sources
-- stage 2 gets the full library, default = Python for Data Analysis
insert into stage_sources (stage_id, source_id, is_default, sort)
select st.id, s.id, (s.title_ar = 'Python for Data Analysis'), v.sort
from (values
  ('تنظيف البيانات بـPython', 'Python for Data Analysis', 1),
  ('تنظيف البيانات بـPython', 'تنظيف البيانات بالعربي — قناة الزيرو', 2),
  ('تنظيف البيانات بـPython', 'Data Cleaning with pandas (Coursera)', 3),
  ('تنظيف البيانات بـPython', 'الكتاب — Python for Data Analysis', 4),
  ('تنظيف البيانات بـPython', 'دورة أكاديمية حسوب — تحليل البيانات', 5),
  ('تنظيف البيانات بـPython', 'pandas Cheat Sheet + تمارين', 6),
  ('الأساسيات: Excel وجداول البيانات', 'أساسيات Excel للتحليل', 1),
  ('SQL وقواعد البيانات', 'SQL للمبتدئين — قناة الزيرو', 1),
  ('التحليل والتمثيل', 'Python for Data Analysis', 1)
) as v(stage_name, source_title, sort)
join stages st on st.name_ar = v.stage_name
join sources s on s.title_ar = v.source_title
on conflict (stage_id, source_id) do nothing;

-- ---------------------------------------------------------------- quiz
insert into quiz_questions (stage_id, question_ar, options, correct_index, sort)
select st.id, v.question_ar, v.options::jsonb, v.correct, v.sort
from (values
  ('تنظيف البيانات بـPython', 'إيه الفرق بين dropna و fillna في pandas؟',
   '["dropna بتحذف الصفوف الناقصة، fillna بتعوّضها بقيمة","dropna بتعوّض، fillna بتحذف","الاتنين بيعملوا نفس الحاجة","مفيش فرق غير في السرعة"]', 0, 1),
  ('تنظيف البيانات بـPython', 'لو عندك عمود تاريخ مخزّن كنص، إيه أول خطوة؟',
   '["تحوّله datetime بـ pd.to_datetime","تحذف العمود","تحسب عليه average","تسيبه زي ما هو"]', 0, 2),
  ('تنظيف البيانات بـPython', 'إيه أول حاجة تعملها قبل ما تحلّل أي داتا؟',
   '["تشوف القيم الناقصة والمكررة","ترسم شارت على طول","تحذف كل الصفوف الفاضية","تصدّرها Excel"]', 0, 3),
  ('الأساسيات: Excel وجداول البيانات', 'إيه أحسن حاجة تعملها قبل تحسب مجموع عمود؟',
   '["تتأكد إن العمود كله أرقام","تحوّله نص","تحذفه","تعمل عليه رسمة"]', 0, 1),
  ('الأساسيات: Excel وجداول البيانات', 'الـ Pivot Table بتفيدك في إيه؟',
   '["تجميع الداتا وتلخيصها بسرعة","تلوين الخلايا","حذف الأعمدة","كتابة المعادلات"]', 0, 2),
  ('الأساسيات: Excel وجداول البيانات', 'لو الخلية فيها خطأ #DIV/0! يبقى إيه؟',
   '["قسمة على صفر أو خلية فاضية","رقم كبير أوي","نص غلط","ملف تلف"]', 0, 3)
) as v(stage_name, question_ar, options, correct, sort)
join stages st on st.name_ar = v.stage_name
where not exists (
  select 1 from quiz_questions q where q.stage_id = st.id and q.question_ar = v.question_ar
);

-- ---------------------------------------------------------------- demo enrollment
insert into enrollments (id, user_id, track_id, current_stage_id, started_at)
select '44444444-4444-4444-8444-444444444444', '11111111-1111-4111-8111-111111111111', t.id, st2.id, now() - interval '12 days'
from tracks t
join stages st2 on st2.track_id = t.id and st2.ord = 2
where t.slug = 'data-analysis-core'
on conflict (user_id, track_id) do nothing;

insert into stage_progress (enrollment_id, stage_id, status, chosen_source_id, started_at, completed_at)
select e.id, st.id,
  case when st.ord = 1 then 'done' when st.ord = 2 then 'open' else 'locked' end,
  case when st.ord = 1 then (select ss.source_id from stage_sources ss where ss.stage_id = st.id and ss.is_default limit 1)
       when st.ord = 2 then (select ss.source_id from stage_sources ss where ss.stage_id = st.id and ss.is_default limit 1)
       else null end,
  case when st.ord <= 2 then now() - interval '12 days' else null end,
  case when st.ord = 1 then now() - interval '6 days' else null end
from enrollments e
join stages st on st.track_id = e.track_id
where e.id = '44444444-4444-4444-8444-444444444444'
on conflict (enrollment_id, stage_id) do nothing;

-- stage 1 tasks (done, 9..12 days ago)
insert into day_tasks (enrollment_id, stage_id, source_part_id, day_index, scheduled_for, title_ar, minutes, status, done_at)
select '44444444-4444-4444-8444-444444444444', st.id, sp.id, sp.ord, (current_date - (13 - sp.ord)), sp.title, sp.minutes,
  'done', now() - ((13 - sp.ord) || ' days')::interval
from stages st
join stage_sources ss on ss.stage_id = st.id and ss.is_default
join source_parts sp on sp.source_id = ss.source_id
where st.name_ar = 'الأساسيات: Excel وجداول البيانات'
  and not exists (
    select 1 from day_tasks d
    where d.enrollment_id = '44444444-4444-4444-8444-444444444444' and d.stage_id = st.id
  );

-- stage 2 tasks (12 days of plan, 6 of them done -> 6-day streak)
insert into day_tasks (enrollment_id, stage_id, source_part_id, day_index, scheduled_for, title_ar, minutes, status, done_at)
select '44444444-4444-4444-8444-444444444444', st.id,
  (select sp.id from source_parts sp join sources s on s.id = sp.source_id
     where s.title_ar = 'Python for Data Analysis' and sp.ord = v.part_ord),
  v.day_index,
  current_date - (6 - v.day_index),
  v.title_ar, v.minutes, v.status::task_status, v.done_at
from stages st
join (values
  (1, 1, 'الجزء ١: قراءة الملفات', 20, 'done', now() - interval '5 days'),
  (2, 2, 'الجزء ٢: القيم الناقصة (جزء ١ من ٢)', 18, 'done', now() - interval '5 days'),
  (3, 2, 'الجزء ٢: القيم الناقصة (جزء ٢ من ٢)', 17, 'done', now() - interval '4 days'),
  (4, 3, 'الجزء ٣: الأنواع والتواريخ (جزء ١ من ٢)', 20, 'done', now() - interval '3 days'),
  (5, 3, 'الجزء ٣: الأنواع والتواريخ (جزء ٢ من ٢)', 20, 'done', now() - interval '2 days'),
  (6, 4, 'الجزء ٤: التكرار والتنظيف', 30, 'done', now() - interval '1 days'),
  (7, 5, 'الجزء ٥: الدمج والتجميع', 25, 'done', now()),
  (8, 6, 'الجزء ٦: التواريخ والمجموعات', 28, 'todo', null),
  (9, 7, 'الجزء ٧: التصدير والتقارير (جزء ١ من ٢)', 16, 'todo', null),
  (10, 7, 'الجزء ٧: التصدير والتقارير (جزء ٢ من ٢)', 16, 'todo', null),
  (11, 8, 'الجزء ٨: تمرين على داتا حقيقية', 30, 'todo', null),
  (12, 9, 'الجزء ٩: مراجعة', 26, 'todo', null)
) as v(day_index, part_ord, title_ar, minutes, status, done_at) on true
where st.name_ar = 'تنظيف البيانات بـPython'
  and not exists (
    select 1 from day_tasks d
    where d.enrollment_id = '44444444-4444-4444-8444-444444444444' and d.stage_id = st.id
  );

-- one graded result for the last finished task
insert into task_results (day_task_id, user_id, quiz_score, proof_url)
select d.id, '11111111-1111-4111-8111-111111111111', 3, null
from day_tasks d
where d.enrollment_id = '44444444-4444-4444-8444-444444444444' and d.day_index = 7
  and not exists (select 1 from task_results r where r.day_task_id = d.id);

select 'seed ok' as result,
  (select count(*) from fields) as fields,
  (select count(*) from tracks) as tracks,
  (select count(*) from stages) as stages,
  (select count(*) from sources) as sources,
  (select count(*) from source_parts) as parts,
  (select count(*) from stage_sources) as stage_sources,
  (select count(*) from day_tasks) as day_tasks;

-- ---------------------------------------------------------------- storage for proofs + projects
insert into storage.buckets (id, name, public)
values ('proofs', 'proofs', false)
on conflict (id) do nothing;

drop policy if exists "proofs own insert" on storage.objects;
create policy "proofs own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'proofs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "proofs own read" on storage.objects;
create policy "proofs own read" on storage.objects for select to authenticated
  using (bucket_id = 'proofs' and ((storage.foldername(name))[1] = auth.uid()::text or is_admin()));

drop policy if exists "proofs own delete" on storage.objects;
create policy "proofs own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'proofs' and (storage.foldername(name))[1] = auth.uid()::text);

select 'storage ok' as result;
