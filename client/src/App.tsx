import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import { chapters, glossary, plan6, resources, type Chapter, type Lesson } from "./data";
import { chapterMeta, deep, hardQuiz, labCodeFor } from "./deep";
import { Lab, examples } from "./Lab";
import {
  LEARNER_STATE_STALE_TIME_MS,
  LEARNING_PROTOCOL,
  LEARNING_PROTOCOL_VERSION,
} from "./constants";
import hero from "./assets/hero.webp";

const FIELDS = actionFields<typeof Actions>();
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d);
const all = chapters.flatMap((c) => c.lessons.map((l) => ({ c, l })));
const totalMins = all.reduce((s, x) => s + x.l.mins, 0);
type View = "home" | "lessons" | "lab" | "road" | "quiz" | "words";
const quizOf = (c: Chapter) => [...c.quiz, ...(hardQuiz[c.id] ?? [])];

export function App() {
  document.documentElement.dataset.learningProtocol = LEARNING_PROTOCOL;
  document.documentElement.dataset.learningProtocolVersion =
    LEARNING_PROTOCOL_VERSION;
  const qc = useQueryClient();
  const state = useQuery({
    queryKey: ["state", LEARNING_PROTOCOL_VERSION],
    queryFn: () => api.getState({}),
    staleTime: LEARNER_STATE_STALE_TIME_MS,
  });
  const [view, setView] = useState<View>("home");
  const [openId, setOpenId] = useState<string | null>(null);
  const [q, setQ] = useState(""); const [chF, setChF] = useState("all"); const [lvF, setLvF] = useState("all");
  const [wordQ, setWordQ] = useState("");
  const [quizId, setQuizId] = useState(chapters[0]?.id ?? "");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [note, setNote] = useState(""); const [notice, setNotice] = useState("");
  const [labDraft, setLabDraft] = useState<string | null>(null);

  const done = new Set((state.data?.progress ?? []).filter((p) => p.done).map((p) => p.lessonId));
  const notes = new Map((state.data?.progress ?? []).map((p) => [p.lessonId, p.note]));
  const scores = new Map((state.data?.scores ?? []).map((s) => [s.chapterId, s]));
  const pct = Math.round((done.size / all.length) * 100);
  const next = all.find((x) => !done.has(x.l.id)) ?? all[all.length - 1];

  const invalidate = () => qc.invalidateQueries({ queryKey: ["state"] });
  const fail = () => setNotice("ذخیره نشد؛ اینترنت را بررسی کن و دوباره بزن.");
  const toggle = useMutation({ mutationFn: (a: { lessonId: string; done: boolean }) => api.setLesson(a), onError: fail, onSettled: invalidate });
  const saveNote = useMutation({ mutationFn: (a: { lessonId: string; note: string }) => api.saveNote(a), onSuccess: () => setNotice("یادداشتت ذخیره شد ✓"), onError: fail, onSettled: invalidate });
  const saveQuiz = useMutation({ mutationFn: (a: { chapterId: string; score: number; total: number }) => api.saveQuiz(a), onError: fail, onSettled: invalidate });
  const saveLab = useMutation({ mutationFn: (code: string) => api.saveLabCode({ code }), onError: fail });
  const saveChallenge = useMutation({ mutationFn: (challengeId: string) => api.saveChallenge({ challengeId }), onError: fail, onSettled: invalidate });
  const labCode = labDraft ?? (state.data?.labCode || examples[0]?.code || "");

  const open = (id: string) => { setOpenId(id); setNote(notes.get(id) ?? ""); setNotice(""); window.scrollTo({ top: 0 }); };
  const go = (v: View) => { setView(v); setOpenId(null); window.scrollTo({ top: 0 }); };
  const current = all.find((x) => x.l.id === openId);

  const filtered = useMemo(() => all.filter(({ c, l }) =>
    (chF === "all" || c.id === chF) && (lvF === "all" || l.level === lvF) &&
    (!q.trim() || (l.title + c.title + l.body.join(" ") + l.points.join(" ")).includes(q.trim()))
  ), [q, chF, lvF]);

  return (
    <div dir="rtl" className="min-h-screen text-[var(--text)]" style={{ background: "radial-gradient(900px 500px at 85% -5%,rgba(34,211,238,.16),transparent 60%),radial-gradient(800px 500px at 0% 20%,rgba(167,139,250,.14),transparent 60%),#060913" }}>
      <SafeAreaTopScrim backgroundColor="#060913" />
      <main className="mx-auto w-full max-w-6xl px-4 pb-32 sm:px-6">
        {state.isPending ? <p className="py-20 text-center text-[var(--dim)]">در حال باز کردن آزمایشگاه یادگیری…</p>
        : state.error ? <div className="py-20 text-center"><p>پیشرفتت خوانده نشد.</p><button className="mt-4 rounded-full bg-cyan-400 px-5 py-2 font-bold text-slate-950" onClick={() => state.refetch()}>دوباره تلاش کن</button></div>
        : current ? <LessonView c={current.c} l={current.l} done={done.has(current.l.id)} note={note} setNote={setNote} notice={notice}
            back={() => setOpenId(null)} open={open}
            onToggle={() => toggle.mutate({ lessonId: current.l.id, done: !done.has(current.l.id) })}
            onNote={() => saveNote.mutate({ lessonId: current.l.id, note })} setNotice={setNotice}
            onLab={(code) => { setLabDraft(code); go("lab"); }} />
        : view === "home" ? (
          <>
            <section className="relative mt-4 overflow-hidden rounded-[28px] border border-white/10">
              <img src={hero} alt="شبکهٔ عصبی شیشه‌ای بالای میز مطالعه و لپ‌تاپ" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to left,rgba(6,9,19,.94) 8%,rgba(6,9,19,.72) 48%,rgba(6,9,19,.25)),linear-gradient(to top,rgba(6,9,19,.9),transparent 55%)" }} />
              <div className="relative flex min-h-[430px] flex-col justify-end p-6 sm:p-10">
                <p className="text-sm font-bold text-cyan-300">مسیر کامل ورود به رشتهٔ هوش مصنوعی · به‌روز با ترندهای ۲۰۲۵ و ۲۰۲۶</p>
                <h1 className="mt-3 max-w-2xl text-4xl font-black leading-[1.25]">از صفرِ مطلق،<br />تا صندلی دانشگاه <span className="text-cyan-300">هوش مصنوعی</span></h1>
                <p className="mt-3 max-w-xl text-[var(--dim)]">هشت فصل در استاندارد CS50 هاروارد و CS229 و CS231n و CS224N استنفورد: {fa(all.length)} درس با شهود، فرمول و استدلال، آزمایشگاه پایتون واقعی همین‌جا در مرورگر، چالش کدنویسی با تست خودکار و آزمون مفهومی هر فصل.</p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <Ring pct={pct} />
                  <div>
                    <p className="text-sm text-[var(--dim)]">{done.size === all.length ? "کل دوره را تمام کردی؛ آمادهٔ دانشگاهی ♛" : "درس بعدی تو:"}</p>
                    <p className="font-extrabold">{next?.l.title}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button onClick={() => next && open(next.l.id)} className="rounded-full bg-cyan-400 px-6 py-2.5 font-black text-slate-950 shadow-[0_0_30px_rgba(34,211,238,.35)]">{done.size ? "ادامهٔ یادگیری ←" : "شروع از درس اول ←"}</button>
                      <button onClick={() => go("lab")} className="rounded-full bg-emerald-400 px-6 py-2.5 font-black text-slate-950 shadow-[0_0_30px_rgba(52,211,153,.3)]">▶ آزمایشگاه پایتون</button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[[fa(chapters.length), "فصل تخصصی"], [fa(all.length), "درس کامل"], [`${fa(Math.round(totalMins / 60))} ساعت`, "مطالعهٔ عمیق"], [fa(chapters.reduce((t, c) => t + quizOf(c).length, 0)), "سؤال آزمون مفهومی"]].map(([a, b]) => (
                <div key={b} className="glass rounded-3xl p-4 text-center"><p className="text-2xl font-black text-cyan-300">{a}</p><p className="text-xs text-[var(--dim)]">{b}</p></div>
              ))}
            </section>

            <div className="mt-10 flex items-end justify-between gap-3">
              <div><h2 className="text-2xl font-black">فصل‌های دوره</h2><p className="text-sm text-[var(--dim)]">به ترتیب بخوان؛ هر فصل سکوی فصل بعدی است.</p></div>
              <p className="shrink-0 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-bold text-amber-200">{fa(done.size)} از {fa(all.length)} درس</p>
            </div>
            <section className="mt-4 grid gap-3 md:grid-cols-2">
              {chapters.map((c) => { const d = c.lessons.filter((l) => done.has(l.id)).length; const s = scores.get(c.id); return (
                <article key={c.id} className="glass rounded-[24px] p-5">
                  <div className="flex items-start gap-4">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-xl font-black" style={{ color: c.color, background: `${c.color}1c`, border: `1px solid ${c.color}55` }}>{c.icon}</div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold" style={{ color: c.color }}>فصل {c.n} · {fa(c.lessons.length)} درس{s ? ` · آزمون ${fa(s.best)}/${fa(s.total)}` : ""}</p>
                      <h3 className="text-lg font-extrabold leading-8">{c.title}</h3>
                      <p className="text-sm text-[var(--dim)]">{c.sub}</p>
                    </div>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full transition-all" style={{ width: `${(d / c.lessons.length) * 100}%`, background: c.color }} /></div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-[var(--dim)]">{fa(d)} از {fa(c.lessons.length)} درس تمام شده</span>
                    <button aria-label={`دیدن درس‌های ${c.title}`} onClick={() => { setChF(c.id); setLvF("all"); setQ(""); go("lessons"); }} className="rounded-full border border-white/15 px-4 py-1.5 text-sm font-bold hover:bg-white/10">درس‌ها ←</button>
                  </div>
                </article>); })}
            </section>

            <section className="glass mt-8 rounded-[24px] p-6">
              <h2 className="text-xl font-black">قانون طلایی این دوره</h2>
              <p className="mt-2 text-[var(--dim)]">هر درس را فقط نخوان: مثال کدش را اجرا کن، تمرینش را انجام بده، بعد تیک «تمام شد» را بزن. روزی یک درس یعنی در کمتر از دو ماه یک دور کامل، و با برنامهٔ شش‌ماههٔ نقشهٔ راه یعنی تسلط واقعی با پروژه.</p>
              <button onClick={() => go("road")} className="mt-4 rounded-full bg-violet-400 px-5 py-2 font-black text-slate-950">دیدن برنامهٔ شش‌ماهه</button>
            </section>
          </>
        ) : view === "lessons" ? (
          <section className="pt-6">
            <h2 className="text-3xl font-black">همهٔ درس‌ها</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">جست‌وجو کن، بر اساس فصل یا سطح فیلتر کن و مستقیم وارد درس شو.</p>
            <div className="glass mt-5 grid gap-3 rounded-[24px] p-4 sm:grid-cols-3">
              <label className="text-xs font-bold text-[var(--dim)]">جست‌وجو در درس‌ها
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثلاً ترنسفورمر، SQL، ایجنت…" className="mt-1 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-2.5 text-base text-white outline-none focus:border-cyan-400" /></label>
              <label className="text-xs font-bold text-[var(--dim)]">فصل
                <select value={chF} onChange={(e) => setChF(e.target.value)} className="mt-1 w-full rounded-2xl border border-white/10 bg-[#10182e] px-3 py-2.5 text-base">
                  <option value="all">همهٔ فصل‌ها</option>{chapters.map((c) => <option key={c.id} value={c.id}>{c.n} · {c.title}</option>)}</select></label>
              <label className="text-xs font-bold text-[var(--dim)]">سطح
                <select value={lvF} onChange={(e) => setLvF(e.target.value)} className="mt-1 w-full rounded-2xl border border-white/10 bg-[#10182e] px-3 py-2.5 text-base">
                  <option value="all">همهٔ سطح‌ها</option><option>مبتدی</option><option>متوسط</option><option>پیشرفته</option></select></label>
            </div>
            <p className="mt-4 text-sm text-[var(--dim)]">{fa(filtered.length)} درس پیدا شد</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {filtered.map(({ c, l }) => (
                <button key={l.id} onClick={() => open(l.id)} className="glass rounded-[22px] p-5 text-right transition hover:border-cyan-300/40">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: c.color }}>فصل {c.n} · {c.title}</span>
                    <span className={done.has(l.id) ? "rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300" : "rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-[var(--dim)]"}>{done.has(l.id) ? "✓ تمام شده" : l.level}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-extrabold leading-8">{l.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-[var(--dim)]">{l.body[0]}</p>
                  <p className="mt-3 text-xs text-[var(--dim)]">⏱ {fa(l.mins)} دقیقه{l.code ? " · مثال کد دارد" : ""} · تمرین عملی</p>
                </button>
              ))}
            </div>
            {filtered.length === 0 && <p className="glass mt-4 rounded-3xl p-8 text-center text-[var(--dim)]">درسی با این جست‌وجو پیدا نشد؛ کلمهٔ ساده‌تری امتحان کن.</p>}
          </section>
        ) : view === "lab" ? (
          <Lab code={labCode} setCode={setLabDraft} saved={state.data?.labCode ?? ""} onSave={(c) => saveLab.mutate(c)}
            passed={state.data?.challenges ?? []} onPassed={(id) => saveChallenge.mutate(id)} />
        ) : view === "road" ? (
          <section className="pt-6">
            <h2 className="text-3xl font-black">نقشهٔ راه صفر تا دانشگاه</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">همین مسیر را اگر تا آخر بروی، در دانشگاه از هم‌کلاسی‌هایت جلوتر شروع می‌کنی.</p>
            <div className="relative mt-8 space-y-3 before:absolute before:bottom-4 before:right-[27px] before:top-4 before:w-px before:bg-gradient-to-b before:from-cyan-400/60 before:via-violet-400/40 before:to-amber-300/60">
              {chapters.map((c) => { const d = c.lessons.filter((l) => done.has(l.id)).length; return (
                <div key={c.id} className="relative flex gap-4">
                  <div className="z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full font-black" style={{ color: "#060913", background: d === c.lessons.length ? "#34d399" : c.color }}>{d === c.lessons.length ? "✓" : c.n}</div>
                  <button aria-label={`رفتن به فصل ${c.title}`} onClick={() => { setChF(c.id); setQ(""); setLvF("all"); go("lessons"); }} className="glass flex-1 rounded-[22px] p-5 text-right">
                    <h3 className="font-extrabold">{c.title}</h3><p className="text-sm text-[var(--dim)]">{c.sub}</p>
                    <p className="mt-2 text-xs" style={{ color: c.color }}>{fa(d)}/{fa(c.lessons.length)} درس · {c.lessons.map((l) => l.title.split(":")[0]).join(" ← ")}</p>
                  </button>
                </div>); })}
            </div>

            <h2 className="mt-12 text-2xl font-black">برنامهٔ مطالعاتی شش‌ماهه</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">با روزی حدود یک تا دو ساعت. هر ماه یک خروجی واقعی دارد، نه فقط درس خوانده‌شده.</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {plan6.map(([m, t, d]) => <article key={m} className="glass rounded-[22px] p-5"><p className="text-xs font-black text-cyan-300">{m}</p><h3 className="mt-1 font-extrabold">{t}</h3><p className="mt-1 text-sm text-[var(--dim)]">{d}</p></article>)}
            </div>

            <h2 className="mt-12 text-2xl font-black">استاندارد دانشگاهی هر فصل</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">هر فصل این دوره روی کدام درس هاروارد یا استنفورد سوار است، پروژهٔ سطح دانشگاهی‌اش چیست و با چه معیاری نمره می‌گیرد.</p>
            <div className="mt-4 space-y-3">
              {chapters.map((c) => { const m = chapterMeta[c.id]; if (!m) return null; return (
                <article key={c.id} className="glass rounded-[24px] p-6">
                  <p className="text-xs font-black" style={{ color: c.color }}>فصل {c.n} · {c.title}</p>
                  <p className="mt-1 font-bold leading-8">{m.standard}</p>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {m.courses.map((x) => x.url ? (
                      <a key={x.name} href={x.url} target="_blank" rel="noreferrer" className="block rounded-2xl border border-white/10 bg-black/25 p-4 transition hover:border-cyan-300/40">
                        <h3 className="font-extrabold text-cyan-200">{x.name} ↗</h3>
                        <p className="text-xs font-bold text-amber-200">سطح: {x.level}</p>
                        <p className="mt-1 text-sm text-[var(--dim)]">{x.desc}</p>
                      </a>) : null)}
                  </div>
                  <p className="mt-3 text-sm text-[var(--dim)]"><b className="text-slate-200">کتاب مرجع:</b> {m.book}</p>
                  <div className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-300/[.06] p-4">
                    <h3 className="font-extrabold text-amber-200">پروژهٔ فصل: {m.project}</h3>
                    <p className="mt-1 text-sm leading-7 text-slate-200">{m.projectDesc}</p>
                    <p className="mt-3 text-xs font-black text-[var(--dim)]">معیار ارزیابی، مثل برگهٔ نمرهٔ استاد:</p>
                    <ul className="mt-1.5 space-y-1.5">
                      {m.rubric.map((r) => <li key={r} className="flex gap-2 text-sm leading-7 text-slate-200"><span className="text-emerald-300">✓</span><span>{r}</span></li>)}
                    </ul>
                  </div>
                </article>); })}
            </div>

            <h2 className="mt-12 text-2xl font-black">منابع معتبر برای عمیق‌تر شدن</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {resources.map(([t, d, u]) => (
                <a key={t} href={u} target="_blank" rel="noreferrer" className="glass block rounded-[22px] p-5 transition hover:border-cyan-300/40">
                  <h3 className="font-extrabold text-cyan-200">{t} ↗</h3><p className="mt-1 text-sm text-[var(--dim)]">{d}</p>
                </a>))}
            </div>
            <p className="mt-4 text-sm text-[var(--dim)]">کتاب‌های مرجع: Hands-On Machine Learning برای یادگیری ماشین پروژه‌محور، CLRS برای الگوریتم، و Deep Learning گودفلو برای نظریهٔ یادگیری عمیق. مستندات رسمی scikit-learn و PyTorch هم همیشه به‌روزترین منبع‌اند.</p>
          </section>
        ) : view === "quiz" ? (() => {
          const c = chapters.find((x) => x.id === quizId) ?? chapters[0]!;
          const quiz = quizOf(c);
          const score = quiz.filter((qq, i) => answers[i] === qq.a).length;
          const answered = Object.keys(answers).length;
          return (
          <section className="pt-6">
            <h2 className="text-3xl font-black">آزمونک فصل‌ها</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">سؤال‌ها در سطح امتحان دانشگاه‌اند: نصف اول مفهوم پایه، بقیه سناریو و تشخیص خطا. بهترین نمره‌ات ذخیره می‌شود.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {chapters.map((x) => <button key={x.id} aria-label={`آزمون ${x.title}`} onClick={() => { setQuizId(x.id); setAnswers({}); setSubmitted(false); }}
                className={`rounded-full px-4 py-2 text-sm font-bold ${x.id === c.id ? "bg-cyan-400 text-slate-950" : "border border-white/15 hover:bg-white/10"}`}>
                {x.n} {x.title}{scores.get(x.id) ? ` · ${fa(scores.get(x.id)!.best)}/${fa(scores.get(x.id)!.total)}` : ""}</button>)}
            </div>
            <div className="mt-6 space-y-4">
              {quiz.map((qq, i) => (
                <article key={i} className="glass rounded-[24px] p-5">
                  <h3 className="font-extrabold">{fa(i + 1)}. {qq.q}</h3>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {qq.options.map((o, j) => {
                      const picked = answers[i] === j;
                      const cls = submitted && j === qq.a ? "border-emerald-400 bg-emerald-400/15 text-emerald-200"
                        : submitted && picked ? "border-rose-400 bg-rose-400/15 text-rose-200"
                        : picked ? "border-cyan-400 bg-cyan-400/15" : "border-white/10 hover:bg-white/5";
                      return <button key={j} disabled={submitted} aria-label={`سؤال ${fa(i + 1)}: ${o}`} onClick={() => setAnswers({ ...answers, [i]: j })} className={`rounded-2xl border px-4 py-3 text-right text-sm font-bold ${cls}`}>{o}</button>;
                    })}
                  </div>
                  {submitted && <p className="mt-3 text-sm text-[var(--dim)]">{answers[i] === qq.a ? "✓ درست. " : "پاسخ درست مشخص شد. "}{qq.why}</p>}
                </article>
              ))}
            </div>
            {!submitted
              ? <button disabled={answered < quiz.length} onClick={() => { setSubmitted(true); saveQuiz.mutate({ chapterId: c.id, score, total: quiz.length }); }}
                  className="mt-6 w-full rounded-full bg-cyan-400 py-3.5 font-black text-slate-950 disabled:opacity-40">
                  {answered < quiz.length ? `اول به همهٔ سؤال‌ها جواب بده (${fa(answered)}/${fa(quiz.length)})` : "ثبت و دیدن نمره"}</button>
              : <div className="glass mt-6 rounded-[24px] p-6 text-center">
                  <p className="text-4xl font-black text-amber-300">{fa(score)} از {fa(quiz.length)}</p>
                  <p className="mt-2 text-[var(--dim)]">{score === quiz.length ? "بی‌نقص! این فصل را واقعاً بلدی ♛" : score >= Math.ceil(quiz.length * 0.6) ? "خوب است؛ توضیح سؤال‌های غلط را بخوان و برو فصل بعد." : "برگرد درس‌های این فصل را یک دور دیگر با تمرین بخوان؛ عجله نکن."}</p>
                  <button onClick={() => { setAnswers({}); setSubmitted(false); }} className="mt-4 rounded-full border border-white/20 px-5 py-2 font-bold">آزمون دوباره</button>
                </div>}
          </section>); })()
        : (
          <section className="pt-6">
            <h2 className="text-3xl font-black">واژه‌نامهٔ تخصصی</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">اصطلاح‌هایی که در دانشگاه و مصاحبه هر روز می‌شنوی، با توضیح یک‌خطی.</p>
            <label className="mt-5 block text-xs font-bold text-[var(--dim)]">جست‌وجو در واژه‌نامه
              <input value={wordQ} onChange={(e) => setWordQ(e.target.value)} placeholder="مثلاً امبدینگ یا Agent…" className="glass mt-1 w-full rounded-2xl px-4 py-3 text-base text-white outline-none focus:border-cyan-400" /></label>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {glossary.filter(([a, b, d]) => !wordQ.trim() || (a + b + d).toLowerCase().includes(wordQ.trim().toLowerCase())).map(([a, b, d]) => (
                <article key={b} className="glass rounded-[20px] p-4">
                  <h3 className="font-extrabold">{a}</h3>
                  <p dir="ltr" className="codebox text-left text-xs font-bold text-cyan-300">{b}</p>
                  <p className="mt-2 text-sm text-[var(--dim)]">{d}</p>
                </article>))}
            </div>
          </section>
        )}
      </main>

      <nav aria-label="بخش‌های دوره" className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#080c1a]/90 backdrop-blur-xl pb-safe">
        <div className="mx-auto grid max-w-2xl grid-cols-6 px-1 pt-2">
          {([["home", "◈", "داشبورد"], ["lessons", "☰", "درس‌ها"], ["lab", "▶", "آزمایشگاه"], ["road", "⬢", "نقشهٔ راه"], ["quiz", "✓", "آزمون"], ["words", "آ", "واژه‌نامه"]] as [View, string, string][]).map(([v, i, t]) => (
            <button key={v} onClick={() => go(v)} aria-current={view === v && !openId ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold ${view === v && !openId ? "text-cyan-300" : "text-[var(--dim)]"}`}>
              <span className="text-lg leading-5">{i}</span>{t}</button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 42, c = 2 * Math.PI * r;
  return (
    <div className="relative h-[104px] w-[104px] shrink-0" role="img" aria-label={`پیشرفت کلی ${fa(pct)} درصد`}>
      <svg viewBox="0 0 104 104" className="-rotate-90">
        <circle cx="52" cy="52" r={r} fill="rgba(6,9,19,.55)" stroke="rgba(255,255,255,.14)" strokeWidth="9" />
        <circle cx="52" cy="52" r={r} fill="none" stroke="#22d3ee" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-xl font-black">{fa(pct)}٪</p><p className="text-[10px] text-[var(--dim)]">پیشرفت</p></div></div>
    </div>
  );
}

function LessonView(p: { c: Chapter; l: Lesson; done: boolean; note: string; setNote: (s: string) => void; notice: string; setNotice: (s: string) => void; back: () => void; open: (id: string) => void; onToggle: () => void; onNote: () => void; onLab: (code: string) => void }) {
  const { c, l } = p;
  const idx = all.findIndex((x) => x.l.id === l.id);
  const prev = all[idx - 1]; const nxt = all[idx + 1];
  const copy = async () => {
    try { await navigator.clipboard.writeText(l.code ?? ""); p.setNotice("کد کپی شد ✓ حالا خودت اجراش کن."); }
    catch { p.setNotice("کپی خودکار نشد؛ کد را دستی انتخاب و کپی کن."); }
  };
  return (
    <article className="mx-auto max-w-3xl pt-6">
      <button onClick={p.back} className="rounded-full border border-white/15 px-4 py-1.5 text-sm font-bold">→ بازگشت</button>
      <p className="mt-6 text-sm font-black" style={{ color: c.color }}>فصل {c.n} · {c.title} · درس {fa(idx + 1)} از {fa(all.length)}</p>
      <h2 className="mt-2 text-3xl font-black leading-[1.35]">{l.title}</h2>
      <p className="mt-2 text-sm text-[var(--dim)]">سطح {l.level} · حدود {fa(l.mins)} دقیقه مطالعه و تمرین</p>

      <div className="mt-6 space-y-5 text-[17px] leading-9 text-slate-200">
        {l.body.map((b, i) => <p key={i}>{b}</p>)}
      </div>

      <section className="glass mt-7 rounded-[24px] p-6">
        <h3 className="font-black text-cyan-300">نکته‌هایی که باید در ذهنت بماند</h3>
        <ul className="mt-3 space-y-2.5">
          {l.points.map((x) => <li key={x} className="flex gap-2.5 leading-8 text-slate-200"><span style={{ color: c.color }}>◆</span><span>{x}</span></li>)}
        </ul>
      </section>

      {l.code && (
        <section className="mt-5 overflow-hidden rounded-[24px] border border-white/10 bg-[#05070f]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
            <h3 className="text-sm font-black text-violet-300">{l.codeTitle ?? "مثال کد"}</h3>
<div className="flex gap-2">
              <button onClick={copy} className="rounded-full bg-white/10 px-4 py-1 text-sm font-bold hover:bg-white/20">کپی کد</button>
              <button onClick={() => p.onLab(labCodeFor[l.id] ?? l.code ?? "")} className="rounded-full bg-emerald-400 px-4 py-1 text-sm font-black text-slate-950">▶ اجرا در آزمایشگاه</button>
            </div>
          </div>
          <pre dir="ltr" className="codebox overflow-x-auto p-5 text-[13px] leading-6 text-cyan-100">{l.code}</pre>
        </section>
      )}

      {deep[l.id] && (() => { const d = deep[l.id]!; return (
        <section className="mt-5 overflow-hidden rounded-[24px] border border-violet-300/25 bg-violet-400/[.06]">
          <div className="border-b border-violet-300/15 px-6 py-4">
            <h3 className="font-black text-violet-200">عمیق‌تر — در سطح استنفورد و هاروارد</h3>
            <p className="text-xs text-[var(--dim)]">شهود، فرمول، استدلال، هزینهٔ محاسبه و اشتباه‌هایی که نمره کم می‌کنند.</p>
          </div>
          <div className="space-y-4 p-6">
            <p className="leading-9 text-slate-200"><b className="text-violet-200">شهود: </b>{d.intuition}</p>
            <pre dir="ltr" className="codebox overflow-x-auto rounded-2xl bg-black/50 p-4 text-center text-[14px] font-bold leading-7 text-cyan-200">{d.formula}</pre>
            <p className="leading-9 text-slate-200"><b className="text-violet-200">چرا درست است؟ </b>{d.why}</p>
            <p className="leading-8 text-slate-200"><b className="text-violet-200">هزینه و پیچیدگی: </b>{d.cost}</p>
            <div>
              <p className="font-black text-rose-200">اشتباهات رایج</p>
              <ul className="mt-2 space-y-2">
                {d.mistakes.map((x) => <li key={x} className="flex gap-2.5 leading-8 text-slate-200"><span className="text-rose-300">✕</span><span>{x}</span></li>)}
              </ul>
            </div>
          </div>
        </section>); })()}

      <section className="mt-5 rounded-[24px] border border-amber-300/25 bg-amber-300/[.07] p-6">
        <h3 className="font-black text-amber-200">جملهٔ طلایی درس</h3>
        <p className="mt-1 text-lg font-bold leading-9">{l.key}</p>
      </section>

      <section className="glass mt-5 rounded-[24px] p-6">
        <h3 className="font-black text-emerald-300">تمرین عملی تو</h3>
        <p className="mt-1 leading-8 text-slate-200">{l.exercise}</p>
      </section>

      <section className="glass mt-5 rounded-[24px] p-6">
        <label htmlFor="lesson-note" className="font-black">یادداشت شخصی این درس</label>
        <textarea id="lesson-note" {...FIELDS.saveNote.note} value={p.note} onChange={(e) => p.setNote(e.target.value)} rows={3}
          placeholder="چیزی که فهمیدی، سؤالی که داری، یا نتیجهٔ تمرینت را اینجا بنویس…"
          className="mt-3 w-full rounded-2xl border border-white/10 bg-black/30 p-4 leading-8 text-white outline-none focus:border-cyan-400" />
        <button onClick={p.onNote} className="mt-3 rounded-full border border-cyan-300/40 px-5 py-2 font-bold text-cyan-200">ذخیرهٔ یادداشت</button>
        {p.notice && <p role="status" className="mt-3 text-sm text-emerald-300">{p.notice}</p>}
      </section>

      <button onClick={p.onToggle} className={`mt-6 w-full rounded-full py-4 text-lg font-black ${p.done ? "border border-emerald-400/50 bg-emerald-400/10 text-emerald-300" : "bg-cyan-400 text-slate-950 shadow-[0_0_35px_rgba(34,211,238,.3)]"}`}>
        {p.done ? "✓ این درس تمام شده — برای برگرداندن بزن" : "تمرین را انجام دادم، تمام شد ✓"}
      </button>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {prev ? <button onClick={() => p.open(prev.l.id)} className="glass rounded-2xl p-4 text-right text-sm"><span className="text-[var(--dim)]">درس قبلی</span><br /><b>{prev.l.title}</b></button> : <span />}
        {nxt ? <button onClick={() => p.open(nxt.l.id)} className="glass rounded-2xl p-4 text-right text-sm"><span className="text-cyan-300">درس بعدی ←</span><br /><b>{nxt.l.title}</b></button> : <p className="glass rounded-2xl p-4 text-sm font-bold text-amber-200">آخرین درس دوره ♛</p>}
      </div>
    </article>
  );
}
