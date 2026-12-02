import { z } from "zod";

// أي رابط لازم http/https بس (حماية من javascript: وغيره)
const safeUrl = z.string().url().refine((u) => /^https?:\/\//i.test(u), "رابط لازم يبدأ بـ http أو https");
const text = (max: number) => z.string().trim().min(1).max(max);

export const Part = z.object({
  id: text(40),
  title: text(200),
  minutes: z.number().int().min(0).max(600),
  topic: text(40),
  estimated: z.boolean().default(false),
});

export const Source = z.object({
  id: text(40),
  type: z.enum(["video", "playlist", "website", "book"]),
  title: text(200),
  url: safeUrl.nullable(),
  language: z.enum(["ar", "en"]),
  why: z.string().max(400).default(""),
  verified: z.boolean().default(false),
  parts: z.array(Part).max(500),
});

export const Check = z.object({ id: text(40), topic: text(40), question: text(300), minutes: z.number().int().min(0).max(60) });

export const Stage = z.object({
  id: text(40),
  name: text(120),
  why: z.string().max(400),
  learn: z.string().max(600),
  can_do: z.string().max(600),
  topics: z.array(z.object({ id: text(40), title: text(200), week: z.string().max(80).optional() })).max(200),
  sources: z.array(Source).max(30),
  checks: z.array(Check).max(300),
});

export const Course = z.object({ id: text(40), title: text(160), stages: z.array(Stage).min(1).max(20) });

export type TCourse = z.infer<typeof Course>;
export type TStage = z.infer<typeof Stage>;
export type TPart = z.infer<typeof Part>;
