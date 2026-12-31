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
