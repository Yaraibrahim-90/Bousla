-- 006: المجالات والمراحل بقت في قاعدة البيانات (تتضاف من صفحة الأدمن)
create table if not exists public.fields (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('tech','languages')),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  title text not null check (char_length(title) between 1 and 120),
  blurb text not null default '' check (char_length(blurb) <= 400),
  published boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.stages (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (char_length(key) <= 40),
  field_id uuid not null references public.fields(id) on delete cascade,
  position int not null default 0,
  name text not null check (char_length(name) between 1 and 120),
  why text not null default '' check (char_length(why) <= 400),
  can_do text not null default '' check (char_length(can_do) <= 400)
);
create index if not exists stages_field_idx on public.stages(field_id, position);
alter table public.fields enable row level security;
alter table public.stages enable row level security;
drop policy if exists "fields_read" on public.fields;
drop policy if exists "fields_admin" on public.fields;
drop policy if exists "stages_read" on public.stages;
drop policy if exists "stages_admin" on public.stages;
create policy "fields_read" on public.fields for select using (auth.role() = 'authenticated' and (published or public.is_admin()));
create policy "fields_admin" on public.fields for all using (public.is_admin()) with check (public.is_admin());
create policy "stages_read" on public.stages for select using (auth.role() = 'authenticated');
create policy "stages_admin" on public.stages for all using (public.is_admin()) with check (public.is_admin());

-- مجال بايثون: نفس المراحل القديمة بنفس المفاتيح (المصادر والتقدم الحاليين يفضلوا شغالين)
insert into public.fields (section, slug, title, blurb, published, position)
values ('tech','python','تحليل البيانات بـ بايثون','ترتيب المراحل مبني على شهادات Google وIBM وإعلانات وظايف (SQL وExcel الأكتر طلباً).',true,1)
on conflict (slug) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'da-1', id, 1, 'أساسيات التحليل والتفكير بالبيانات', 'تفهم شغلة المحلل وتسأل السؤال الصح قبل ما تفتح أي برنامج.', 'تقرا جدول بيانات وتقول إيه اللي ممكن نسأله منه.' from public.fields where slug='python' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'da-2', id, 2, 'Excel و Google Sheets', 'أكتر أداة مطلوبة في الشغل اليومي (موجودة في أكتر من نص الوظايف).', 'تنضّف جدول مبيعات وتطلع منه تقرير بـ Pivot ورسم.' from public.fields where slug='python' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'da-3', id, 3, 'SQL', 'أكتر مهارة مطلوبة: بتسحب البيانات من قواعد البيانات بنفسك.', 'تكتب استعلامات تجاوب أسئلة من قاعدة بيانات حقيقية.' from public.fields where slug='python' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'da-4', id, 4, 'التصوّر ولوحات المتابعة', 'تعرض النتايج بشكل الناس تفهمه وتاخد منه قرار (Power BI أو Tableau، هنختار واحدة).', 'تبني لوحة متابعة كاملة وتشرحها في دقيقتين.' from public.fields where slug='python' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'python-1', id, 5, 'بايثون لتحليل البيانات', 'تأتمت شغلك وتحلل بيانات أكبر من الإكسل.', 'تكتب برنامج صغير يقرا بيانات ويلخّصها.' from public.fields where slug='python' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'da-6', id, 6, 'مشروع ختامي وملف أعمال', 'المشروع هو اللي بيثبت إنك بتعرف، مش الشهادة.', 'تنزّل مشروع على GitHub وتعرضه في مقابلة.' from public.fields where slug='python' on conflict (key) do nothing;

-- مجال الإنجليزي (مراحل مستويات CEFR المعروفة). مش ظاهر للطلاب لحد ما تفعّليه بعد إضافة المصادر.
insert into public.fields (section, slug, title, blurb, published, position)
values ('languages','english','اللغة الإنجليزية','من الصفر لحد الطلاقة، على مستويات CEFR المعروفة عالمياً.',false,1)
on conflict (slug) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'en-a1', id, 1, 'A1 · البداية', 'تفهم وتقول جمل بسيطة عن نفسك وحياتك اليومية.', 'تعرّف بنفسك وتسأل أسئلة بسيطة.' from public.fields where slug='english' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'en-a2', id, 2, 'A2 · الأساسيات', 'تتعامل في مواقف يومية بسيطة (سفر، أكل، شغل).', 'تحكي عن يومك وماضيك بجمل بسيطة.' from public.fields where slug='english' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'en-b1', id, 3, 'B1 · المتوسط', 'تتكلم وتفهم في أغلب المواقف العادية.', 'تفهم المحتوى الواضح وتعبّر عن رأيك.' from public.fields where slug='english' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'en-b2', id, 4, 'B2 · فوق المتوسط', 'تتناقش بطلاقة وتفهم نصوص ومحاضرات معقدة.', 'تشتغل أو تدرس بالإنجليزي.' from public.fields where slug='english' on conflict (key) do nothing;
insert into public.stages (key, field_id, position, name, why, can_do) select 'en-c1', id, 5, 'C1 · متقدم', 'تستخدم اللغة بمرونة في الشغل والدراسة.', 'تكتب وتتكلم بدقة في المواضيع المهنية.' from public.fields where slug='english' on conflict (key) do nothing;
