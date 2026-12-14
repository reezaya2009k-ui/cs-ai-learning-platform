import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const progress = sqliteTable("progress", {
  lessonId: text("lesson_id").primaryKey(),
  done: integer("done").notNull().default(0),
  note: text("note").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const quizScores = sqliteTable("quiz_scores", {
  chapterId: text("chapter_id").primaryKey(),
  best: integer("best").notNull(),
  total: integer("total").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const labCode = sqliteTable("lab_code", {
  id: integer("id").primaryKey(),
  code: text("code").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
export const challengeResults = sqliteTable("challenge_results", {
  challengeId: text("challenge_id").primaryKey(),
  done: integer("done").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
