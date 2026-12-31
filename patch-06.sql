-- patch-06: real parts + video ids for the single-video sources
-- Generated from the seed's own source urls; no invented ids.
-- For a single-video source every part is a slice of the same video, so each part
-- carries that video's id; a source with no parts gets one part for the whole video.

-- Matplotlib (#1 → #7)  (ar, 144 min)  id=9pot3wR0UKY
update source_parts set video_id = '9pot3wR0UKY' where source_id = '1396b3ec-9868-42dd-82b7-28671c6bc626' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select '1396b3ec-9868-42dd-82b7-28671c6bc626', 1, $q$الفيديو كامل$q$, 144, '9pot3wR0UKY'
where not exists (select 1 from source_parts where source_id = '1396b3ec-9868-42dd-82b7-28671c6bc626');

-- Excel for Data Analysis Bootcamp | من الصفر للاحتراف في مكان  (ar, 381 min)  id=YL5sFhP4NL4
update source_parts set video_id = 'YL5sFhP4NL4' where source_id = '13bf2fd6-2597-4b0e-a1f3-5f7538d20efc' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select '13bf2fd6-2597-4b0e-a1f3-5f7538d20efc', 1, $q$الفيديو كامل$q$, 381, 'YL5sFhP4NL4'
where not exists (select 1 from source_parts where source_id = '13bf2fd6-2597-4b0e-a1f3-5f7538d20efc');

-- Python NumPy Tutorial for Beginners  (en, 58 min)  id=QUT1VHiLmmI
update source_parts set video_id = 'QUT1VHiLmmI' where source_id = '217cd893-90bd-4c47-8012-92352d6f5235' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select '217cd893-90bd-4c47-8012-92352d6f5235', 1, $q$الفيديو كامل$q$, 58, 'QUT1VHiLmmI'
where not exists (select 1 from source_parts where source_id = '217cd893-90bd-4c47-8012-92352d6f5235');

-- Power BI for Data Analytics - Full Course for Beginners  (en, 504 min)  id=FwjaHCVNBWA
update source_parts set video_id = 'FwjaHCVNBWA' where source_id = '7322ce37-b21e-498f-b947-80a87584e3c7' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select '7322ce37-b21e-498f-b947-80a87584e3c7', 1, $q$الفيديو كامل$q$, 504, 'FwjaHCVNBWA'
where not exists (select 1 from source_parts where source_id = '7322ce37-b21e-498f-b947-80a87584e3c7');

-- Python Full Course for free (من 00:00:00 إلى 05:14:22)  (en, 314 min)  id=ix9cRaBkVe0
update source_parts set video_id = 'ix9cRaBkVe0' where source_id = '8c358212-e07e-4b77-8f37-38234bc5b47f' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select '8c358212-e07e-4b77-8f37-38234bc5b47f', 1, $q$الفيديو كامل$q$, 314, 'ix9cRaBkVe0'
where not exists (select 1 from source_parts where source_id = '8c358212-e07e-4b77-8f37-38234bc5b47f');

-- Pandas Crash Course in 5 hours || احترف مكتبة البانداس في 5   (ar, 294 min)  id=upYyREb2xI8
update source_parts set video_id = 'upYyREb2xI8' where source_id = '8d0b29d9-69a3-4445-b694-06ad715f6290' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select '8d0b29d9-69a3-4445-b694-06ad715f6290', 1, $q$الفيديو كامل$q$, 294, 'upYyREb2xI8'
where not exists (select 1 from source_parts where source_id = '8d0b29d9-69a3-4445-b694-06ad715f6290');

-- Excel for Data Analytics - Full Course for Beginners  (en, 659 min)  id=pCJ15nGFgVg
update source_parts set video_id = 'pCJ15nGFgVg' where source_id = 'a08674ee-6dce-40c0-b944-bb748e172029' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select 'a08674ee-6dce-40c0-b944-bb748e172029', 1, $q$الفيديو كامل$q$, 659, 'pCJ15nGFgVg'
where not exists (select 1 from source_parts where source_id = 'a08674ee-6dce-40c0-b944-bb748e172029');

-- Matplotlib Tutorial (Part 1 → Part 10)  (en, 214 min)  id=UO98lJQ3QGI
update source_parts set video_id = 'UO98lJQ3QGI' where source_id = 'a26c7d9a-4119-4e08-b913-09e6879a5263' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select 'a26c7d9a-4119-4e08-b913-09e6879a5263', 1, $q$الفيديو كامل$q$, 214, 'UO98lJQ3QGI'
where not exists (select 1 from source_parts where source_id = 'a26c7d9a-4119-4e08-b913-09e6879a5263');

-- الإحصاء لعلم البيانات (الإحصاء الوصفي) | Statistics for Data  (ar, 47 min)  id=_VO9GSrKlYM
update source_parts set video_id = '_VO9GSrKlYM' where source_id = 'b4c16e95-3d70-4474-b3dc-6bc741a092df' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select 'b4c16e95-3d70-4474-b3dc-6bc741a092df', 1, $q$الفيديو كامل$q$, 47, '_VO9GSrKlYM'
where not exists (select 1 from source_parts where source_id = 'b4c16e95-3d70-4474-b3dc-6bc741a092df');

-- Complete Python Pandas Data Science Tutorial! (Reading CSV/E  (en, 60 min)  id=vmEHCJofslg
update source_parts set video_id = 'vmEHCJofslg' where source_id = 'cc3d5103-a851-4f57-baa6-1417a0102d3d' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select 'cc3d5103-a851-4f57-baa6-1417a0102d3d', 1, $q$الفيديو كامل$q$, 60, 'vmEHCJofslg'
where not exists (select 1 from source_parts where source_id = 'cc3d5103-a851-4f57-baa6-1417a0102d3d');

-- SQL for Data Analytics - Learn SQL in 4 Hours  (en, 249 min)  id=7mz73uXD9DA
update source_parts set video_id = '7mz73uXD9DA' where source_id = 'd6c059e3-4a54-4497-a9a0-5f4a6883a9a5' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select 'd6c059e3-4a54-4497-a9a0-5f4a6883a9a5', 1, $q$الفيديو كامل$q$, 249, '7mz73uXD9DA'
where not exists (select 1 from source_parts where source_id = 'd6c059e3-4a54-4497-a9a0-5f4a6883a9a5');

-- تعلم SQL لتحليل البيانات من المبتدئ للاحتراف في 3 ساعات  (ar, 181 min)  id=0vyXvLDHskM
update source_parts set video_id = '0vyXvLDHskM' where source_id = 'ee6ebaa2-c170-4a71-915a-7f4a1cf0aff6' and video_id is null;
insert into source_parts (source_id, ord, title, minutes, video_id)
select 'ee6ebaa2-c170-4a71-915a-7f4a1cf0aff6', 1, $q$الفيديو كامل$q$, 181, '0vyXvLDHskM'
where not exists (select 1 from source_parts where source_id = 'ee6ebaa2-c170-4a71-915a-7f4a1cf0aff6');

-- check: every part should now carry a video id, and no source should be part-less
select s.title_ar, s.type, count(p.id) as parts, count(p.video_id) as with_video
from sources s left join source_parts p on p.source_id = s.id
group by s.id, s.title_ar, s.type order by parts asc;
