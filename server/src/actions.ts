import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const ok = z.object({ ok: z.boolean() });
export const Actions = {
  getState: defineAction({
    description: "Returns completed lessons, personal notes and best quiz scores.",
    request: z.object({}),
    response: z.object({
      progress: z.array(z.object({ lessonId: z.string(), done: z.boolean(), note: z.string() })),
      scores: z.array(z.object({ chapterId: z.string(), best: z.number(), total: z.number() })),
      labCode: z.string(),
      challenges: z.array(z.string()),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const p = await db.select().from(schema.progress);
      const s = await db.select().from(schema.quizScores);
      const [lab] = await db.select().from(schema.labCode).where(eq(schema.labCode.id,1));
      const ch = await db.select().from(schema.challengeResults);
      return { progress: p.map(r=>({lessonId:r.lessonId,done:r.done===1,note:r.note})), scores: s.map(r=>({chapterId:r.chapterId,best:r.best,total:r.total})), labCode: lab?.code ?? "", challenges: ch.filter(r=>r.done===1).map(r=>r.challengeId) };
    },
  }),
  setLesson: defineAction({
    description: "Marks a lesson done or not done.",
    request: z.object({ lessonId: z.string().min(1).max(80), done: z.boolean() }),
    response: ok,
    async handler(ctx, a) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.select().from(schema.progress).where(eq(schema.progress.lessonId,a.lessonId));
      if (row) await db.update(schema.progress).set({done:a.done?1:0,updatedAt:new Date()}).where(eq(schema.progress.lessonId,a.lessonId));
      else await db.insert(schema.progress).values({lessonId:a.lessonId,done:a.done?1:0,note:""});
      ctx.invalidateQueries(); return {ok:true};
    },
  }),
  saveNote: defineAction({
    description: "Saves the learner's personal note for a lesson.",
    request: z.object({ lessonId: z.string().min(1).max(80), note: z.string().max(4000) }),
    response: ok,
    async handler(ctx, a) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.select().from(schema.progress).where(eq(schema.progress.lessonId,a.lessonId));
      if (row) await db.update(schema.progress).set({note:a.note,updatedAt:new Date()}).where(eq(schema.progress.lessonId,a.lessonId));
      else await db.insert(schema.progress).values({lessonId:a.lessonId,done:0,note:a.note});
      ctx.invalidateQueries(); return {ok:true};
    },
  }),
  saveQuiz: defineAction({
    description: "Saves a chapter quiz result, keeping the best score.",
    request: z.object({ chapterId: z.string().min(1).max(80), score: z.number().int().min(0).max(50), total: z.number().int().min(1).max(50) }),
    response: ok,
    async handler(ctx, a) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.select().from(schema.quizScores).where(eq(schema.quizScores.chapterId,a.chapterId));
      if (row) await db.update(schema.quizScores).set({best:Math.max(row.best,a.score),total:a.total,updatedAt:new Date()}).where(eq(schema.quizScores.chapterId,a.chapterId));
      else await db.insert(schema.quizScores).values({chapterId:a.chapterId,best:a.score,total:a.total});
      ctx.invalidateQueries(); return {ok:true};
    },
  }),
  saveLabCode: defineAction({
    description: "Saves the learner's Python lab code.",
    request: z.object({ code: z.string().max(30000) }),
    response: ok,
    async handler(ctx, a) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.select().from(schema.labCode).where(eq(schema.labCode.id,1));
      if (row) await db.update(schema.labCode).set({code:a.code,updatedAt:new Date()}).where(eq(schema.labCode.id,1));
      else await db.insert(schema.labCode).values({id:1,code:a.code});
      return {ok:true};
    },
  }),
  saveChallenge: defineAction({
    description: "Marks a coding challenge as passed.",
    request: z.object({ challengeId: z.string().min(1).max(80) }),
    response: ok,
    async handler(ctx, a) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.select().from(schema.challengeResults).where(eq(schema.challengeResults.challengeId,a.challengeId));
      if (row) await db.update(schema.challengeResults).set({done:1,updatedAt:new Date()}).where(eq(schema.challengeResults.challengeId,a.challengeId));
      else await db.insert(schema.challengeResults).values({challengeId:a.challengeId,done:1});
      ctx.invalidateQueries(); return {ok:true};
    },
  }),
} satisfies ActionsModule;
