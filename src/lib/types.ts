export type SourceType = "video_playlist" | "course" | "book" | "article" | "exercise" | "site";
export type LangCode = "ar" | "en";
export type ProjectStatus = "pending" | "approved" | "rejected";
export type TaskStatus = "todo" | "done" | "skipped";
export type StageStatus = "locked" | "open" | "in_progress" | "done";

export type FieldRow = {
  id: string;
  slug: string;
  name_ar: string;
  icon: string | null;
  color: string | null;
  is_published: boolean;
  sort: number;
  tags: string[] | null;
};

export type TrackRow = {
  id: string;
  field_id: string;
  slug: string;
  name_ar: string;
  summary_ar: string | null;
  is_published: boolean;
  sort: number;
};

export type StageRow = {
  id: string;
  track_id: string;
  ord: number;
  name_ar: string;
  why_ar: string | null;
  outcome_ar: string | null;
  project_brief_ar: string | null;
  project_criteria: string[];
  est_minutes: number | null;
  project_sample_url?: string | null;
};

export type SourceRow = {
  id: string;
  title_ar: string;
  type: SourceType;
  lang: LangCode;
  level: string | null;
  url: string | null;
  provider: string | null;
  total_minutes: number | null;
  is_free: boolean;
};

export type SourcePartRow = {
  id: string;
  source_id: string;
  ord: number;
  title: string;
  minutes: number | null;
  video_id: string | null;
};

export type StageSourceRow = {
  id: string;
  stage_id: string;
  source_id: string;
  is_default: boolean;
  sort: number;
  lang: LangCode | null;
};

export type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  role: "student" | "admin";
  field_id: string | null;
  daily_minutes: number | null;
  days_per_week: number | null;
  reminder_hour: number | null;
};

export type EnrollmentRow = {
  id: string;
  user_id: string;
  track_id: string;
  current_stage_id: string | null;
  started_at: string;
};

export type StageProgressRow = {
  id: string;
  enrollment_id: string;
  stage_id: string;
  status: StageStatus;
  chosen_source_id: string | null;
  started_at: string | null;
  completed_at: string | null;
};

export type DayTaskRow = {
  id: string;
  enrollment_id: string;
  stage_id: string;
  source_part_id: string | null;
  day_index: number;
  scheduled_for: string | null;
  title_ar: string | null;
  minutes: number | null;
  status: TaskStatus;
  done_at: string | null;
};

export type QuizQuestionRow = {
  id: string;
  stage_id: string;
  part_id?: string | null;
  question_ar: string;
  options: string[];
  correct_index: number;
  sort: number;
};

export type TaskResultRow = {
  id: string;
  day_task_id: string;
  user_id: string;
  quiz_score: number | null;
  proof_url: string | null;
  created_at: string;
};

export type ProjectRow = {
  id: string;
  user_id: string;
  stage_id: string;
  file_url: string | null;
  note: string | null;
  status: ProjectStatus;
  review_note: string | null;
  submitted_at: string;
  reviewed_at: string | null;
};
