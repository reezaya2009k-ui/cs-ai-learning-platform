import { useMemo, useRef, useState, type ReactNode } from "react";

const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.26.3/full/pyodide.js";
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d);

export const examples: { id: string; title: string; desc: string; code: string }[] = [
  { id: "hello", title: "شروع پایتون", desc: "متغیر، متن و چاپ", code: `# اولین برنامهٔ تو — تغییرش بده و دوباره اجرا کن
name = "دانشجوی هوش مصنوعی"
goal = "دانشگاه"
print(f"سلام {name}!")
print(f"هدف: {goal}")

scores = [18, 15, 20, 17]
print("میانگین نمره‌ها:", sum(scores) / len(scores))
print("بهترین نمره:", max(scores))` },
  { id: "loops", title: "حلقه و تابع", desc: "فیبوناچی و اعداد اول", code: `def fib(n):
    a, b = 0, 1
    out = []
    for _ in range(n):
        out.append(a)
        a, b = b, a + b
    return out

def is_prime(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True

print("فیبوناچی:", fib(12))
print("اول‌های زیر ۵۰:", [n for n in range(50) if is_prime(n)])` },
  { id: "numpy", title: "NumPy و ماتریس", desc: "همان ضرب ماتریسی شبکهٔ عصبی", code: `import numpy as np

# سه خانه، سه ویژگی: متراژ، اتاق، سن بنا
X = np.array([[80, 2, 5],
              [120, 3, 2],
              [60, 1, 10]], dtype=float)
w = np.array([0.5, 10.0, -2.0])

print("امتیاز هر خانه (X @ w):", X @ w)
print("میانگین هر ستون:", X.mean(axis=0))
print("شکل ماتریس:", X.shape)

# شباهت کسینوسی دو بردار — قلب جست‌وجوی معنایی
a, b = np.array([1., 2, 3]), np.array([2., 4, 6.5])
cos = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
print("شباهت کسینوسی:", round(float(cos), 4))` },
  { id: "regression", title: "رگرسیون خطی از صفر", desc: "گرادیان‌کاهشی، بدون کتابخانهٔ ML", code: `import numpy as np

np.random.seed(0)
x = np.linspace(0, 10, 50)
y = 3 * x + 7 + np.random.randn(50) * 2   # قانون واقعی: y = 3x + 7

w, b, lr = 0.0, 0.0, 0.01
for epoch in range(300):
    pred = w * x + b
    err = pred - y
    gw = (2 / len(x)) * np.sum(err * x)    # مشتق هزینه نسبت به w
    gb = (2 / len(x)) * np.sum(err)
    w -= lr * gw
    b -= lr * gb
    if epoch % 100 == 0:
        print(f"دور {epoch}: هزینه MSE = {np.mean(err**2):.2f}")

print(f"\\nمدل یاد گرفت:  y = {w:.2f}x + {b:.2f}")
print("قانون واقعی بود: y = 3.00x + 7.00")
print("پیش‌بینی برای x=20 :", round(float(w * 20 + b), 1))` },
  { id: "nn", title: "شبکهٔ عصبی ساده", desc: "یک نورون که XOR نیست، AND را یاد می‌گیرد", code: `import numpy as np

np.random.seed(1)
X = np.array([[0.,0],[0,1],[1,0],[1,1]])
y = np.array([[0.],[0],[0],[1]])          # تابع AND

sigmoid = lambda z: 1 / (1 + np.exp(-z))
W = np.random.randn(2, 1)
b = np.zeros(1)

for epoch in range(2000):
    out = sigmoid(X @ W + b)              # رفت
    grad = (out - y) * out * (1 - out)    # پس‌انتشار
    W -= 0.5 * (X.T @ grad) / len(X)
    b -= 0.5 * grad.mean(axis=0)

print("خروجی نورون بعد از آموزش:")
for row, p in zip(X, sigmoid(X @ W + b)):
    print(f"  {row.astype(int)} -> {p[0]:.3f}")
print("وزن‌های یادگرفته‌شده:", W.ravel().round(2), "بایاس:", b.round(2))` },
  { id: "chart", title: "نمودار با Matplotlib", desc: "نمودار همین‌جا زیر کنسول نمایش داده می‌شود", code: `import numpy as np
import matplotlib.pyplot as plt

np.random.seed(0)
hours = np.random.uniform(0, 10, 60)
score = 8 + 1.1 * hours + np.random.randn(60) * 1.5

plt.figure(figsize=(7, 4.2))
plt.scatter(hours, score, color="#22d3ee", edgecolors="#060913")
w, b = np.polyfit(hours, score, 1)
xs = np.array([0, 10])
plt.plot(xs, w * xs + b, color="#f5c451", linewidth=2.5)
plt.xlabel("Study hours per day")
plt.ylabel("Score")
plt.title("More study, higher score")
plt.grid(alpha=0.25)
plt.show()

print(f"خط رگرسیون: score = {w:.2f} * hours + {b:.2f}")` },
  { id: "sklearn", title: "یادگیری ماشین با scikit-learn", desc: "طبقه‌بندی واقعی با ارزیابی", code: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

data = load_iris()
Xtr, Xte, ytr, yte = train_test_split(
    data.data, data.target, test_size=0.25, random_state=0)

model = RandomForestClassifier(n_estimators=200, random_state=0)
model.fit(Xtr, ytr)
pred = model.predict(Xte)

print("دقت روی دادهٔ آزمون:", round(float(accuracy_score(yte, pred)), 3))
print(classification_report(yte, pred, target_names=data.target_names))` },
];

export const challenges: { id: string; title: string; level: string; task: string; starter: string; test: string }[] = [
  { id: "ch1", title: "جمع عددهای زوج", level: "مبتدی", task: "تابع sum_even(nums) را بنویس که جمع عددهای زوج فهرست را برگرداند.", starter: `def sum_even(nums):\n    # کد تو اینجا\n    pass\n\nprint(sum_even([1, 2, 3, 4, 5, 6]))  # باید بشود 12`,
    test: `assert sum_even([1,2,3,4]) == 6\nassert sum_even([]) == 0\nassert sum_even([7,9,11]) == 0\nassert sum_even([-2, 2, 10]) == 10` },
  { id: "ch2", title: "رشتهٔ متقارن", level: "مبتدی", task: "تابع is_palindrome(s) را بنویس؛ فاصله و بزرگی حروف مهم نیست. «Race Car» متقارن است.", starter: `def is_palindrome(s):\n    pass\n\nprint(is_palindrome("Race Car"))  # True`,
    test: `assert is_palindrome("Race Car") is True\nassert is_palindrome("python") is False\nassert is_palindrome("") is True\nassert is_palindrome("ab a") is True` },
  { id: "ch3", title: "شمارش کلمه‌ها", level: "مبتدی", task: "تابع word_count(text) دیکشنریِ تعداد هر کلمه را برگرداند (حروف کوچک).", starter: `def word_count(text):\n    pass\n\nprint(word_count("ai is AI"))  # {'ai': 2, 'is': 1}`,
    test: `assert word_count("ai is AI") == {"ai":2,"is":1}\nassert word_count("") == {}\nassert word_count("a a a") == {"a":3}` },
  { id: "ch4", title: "جست‌وجوی دودویی", level: "متوسط", task: "تابع binary_search(a, x) روی فهرست مرتب، شاخص x یا ‎-1‎ را برگرداند. پیچیدگی باید O(log n) باشد، نه گشتن خطی.", starter: `def binary_search(a, x):\n    pass\n\nprint(binary_search([1,3,5,7,9], 7))  # 3`,
    test: `assert binary_search([1,3,5,7,9],7) == 3\nassert binary_search([1,3,5],4) == -1\nassert binary_search([],1) == -1\nassert binary_search(list(range(1000000)), 999999) == 999999` },
  { id: "ch5", title: "فیبوناچی سریع", level: "متوسط", task: "تابع fib(n) را طوری بنویس که fib(200) را هم آنی حساب کند. بازگشت سادهٔ نمایی در تست گیر می‌کند؛ حلقه یا حافظه لازم است.", starter: `def fib(n):\n    pass\n\nprint(fib(10))  # 55`,
    test: `assert fib(0) == 0 and fib(1) == 1\nassert fib(10) == 55\nassert fib(200) == 280571172992510140037611932413038677189525` },
  { id: "ch6", title: "میانگین و انحراف معیار از صفر", level: "متوسط", task: "تابع stats(nums) تاپل (میانگین، انحراف معیار جامعه) را بدون کتابخانهٔ آمار برگرداند.", starter: `def stats(nums):\n    pass\n\nprint(stats([2,4,4,4,5,5,7,9]))  # (5.0, 2.0)`,
    test: `m,s = stats([2,4,4,4,5,5,7,9])\nassert abs(m-5.0) < 1e-9 and abs(s-2.0) < 1e-9\nm,s = stats([10])\nassert m == 10 and s == 0` },
  { id: "ch7", title: "شباهت کسینوسی", level: "پیشرفته", task: "تابع cosine(a, b) شباهت کسینوسی دو فهرست هم‌اندازه را برگرداند؛ همان قلب جست‌وجوی معنایی و RAG.", starter: `import math\n\ndef cosine(a, b):\n    pass\n\nprint(cosine([1,0],[0,1]))  # 0.0`,
    test: `assert abs(cosine([1,0],[0,1])) < 1e-9\nassert abs(cosine([1,2,3],[2,4,6]) - 1) < 1e-9\nassert abs(cosine([1,0],[-1,0]) + 1) < 1e-9` },
  { id: "ch8", title: "گرادیان‌کاهشی از صفر", level: "پیشرفته", task: "تابع minimize() با گرادیان‌کاهشی کمینهٔ f(x) = (x-4)² + 3 را پیدا و x را برگرداند (از x=0 شروع کن).", starter: `def minimize():\n    x = 0.0\n    lr = 0.1\n    # مشتق f یعنی 2*(x-4) ؛ حلقه را کامل کن\n    pass\n\nprint(minimize())  # نزدیک 4`,
    test: `assert abs(minimize() - 4) < 0.001` },
];

/* eslint-disable @typescript-eslint/no-explicit-any */
type Py = any;
let pyPromise: Promise<Py> | null = null;
function loadPy(onStatus: (s: string) => void): Promise<Py> {
  if (pyPromise) return pyPromise;
  pyPromise = (async () => {
    onStatus("در حال روشن کردن پایتون در مرورگر… بار اول کمی طول می‌کشد.");
    if (!(window as Py).loadPyodide) {
      await new Promise<void>((res, rej) => {
        const sc = document.createElement("script");
        sc.src = PYODIDE; sc.onload = () => res(); sc.onerror = () => rej(new Error("script"));
        document.head.appendChild(sc);
      });
    }
    const py = await (window as Py).loadPyodide();
    return py;
  })();
  pyPromise.catch(() => { pyPromise = null; });
  return pyPromise;
}

const KW = /^(def|return|for|while|if|elif|else|import|from|as|class|try|except|finally|with|lambda|pass|break|continue|in|is|not|and|or|None|True|False|assert|raise|yield|global)$/;
export function highlight(code: string): ReactNode[] {
  const re = /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(\d+\.?\d*)\b|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/g;
  const out: ReactNode[] = []; let m: RegExpExecArray | null; let i = 0;
  while ((m = re.exec(code))) {
    const [t, com, str, num, word] = m;
    const color = com ? "#64748b" : str ? "#f5c451" : num ? "#f0abfc" : word && KW.test(word) ? "#22d3ee" : word && /^(print|len|range|sum|max|min|abs|int|float|str|list|dict|set|sorted|enumerate|zip|round|input|type|open)$/.test(word) ? "#a78bfa" : undefined;
    out.push(color ? <span key={i++} style={{ color, fontWeight: word && KW.test(word) ? 700 : undefined }}>{t}</span> : t);
  }
  return out;
}

export function Lab(p: { code: string; setCode: (s: string) => void; saved: string; onSave: (s: string) => void; passed: string[]; onPassed: (id: string) => void }) {
  const [out, setOut] = useState(""); const [err, setErr] = useState("");
  const [imgs, setImgs] = useState<string[]>([]); const [busy, setBusy] = useState("");
  const [stdin, setStdin] = useState("18"); const [notice, setNotice] = useState("");
  const [challenge, setChallenge] = useState<string | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null); const preRef = useRef<HTMLPreElement>(null); const numRef = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => p.code.split("\n").length, [p.code]);
  const ch = challenges.find((c) => c.id === challenge);

  async function run(testCode?: string) {
    setBusy("در حال اجرا…"); setOut(""); setErr(""); setImgs([]); setNotice("");
    let buffer = "";
    try {
      const py = await loadPy(setBusy);
      setBusy("در حال اجرا… اگر کتابخانهٔ تازه‌ای import کرده باشی، بار اول دانلودش کمی طول می‌کشد.");
      py.setStdout({ batched: (s: string) => { buffer += s + "\n"; setOut(buffer); } });
      py.setStderr({ batched: (s: string) => { buffer += s + "\n"; setOut(buffer); } });
      await py.loadPackagesFromImports(p.code + (testCode ?? ""));
      py.globals.set("__lab_inputs", stdin.split("\n"));
      await py.runPythonAsync(`
import builtins as __b
__it = iter([str(v) for v in __lab_inputs])
def __lab_input(prompt=""):
    print(prompt, end="")
    try:
        v = next(__it)
    except StopIteration:
        raise EOFError("ورودی تمام شد؛ در کادر «ورودی برنامه» خط بیشتری بنویس")
    print(v)
    return v
__b.input = __lab_input
try:
    import matplotlib
    matplotlib.use("Agg")
except Exception:
    pass
`);
      await py.runPythonAsync(p.code);
      if (/matplotlib|plt\./.test(p.code)) {
        const data: string = await py.runPythonAsync(`
import io, base64
import matplotlib.pyplot as __plt
__imgs = []
for __n in __plt.get_fignums():
    __buf = io.BytesIO()
    __plt.figure(__n).savefig(__buf, format="png", dpi=150, bbox_inches="tight", facecolor="white")
    __imgs.append(base64.b64encode(__buf.getvalue()).decode())
__plt.close("all")
"\\n".join(__imgs)
`);
        if (data) setImgs(data.split("\n").filter(Boolean));
      }
      if (testCode && ch) {
        try {
          await py.runPythonAsync(testCode);
          setNotice(`✓ آفرین! چالش «${ch.title}» همهٔ تست‌ها را رد کرد.`);
          p.onPassed(ch.id);
        } catch {
          setErr("هنوز نه؛ یکی از تست‌های پنهان رد نشد. حالت‌های لبه‌ای را چک کن: ورودی خالی، عدد منفی، اولین و آخرین عنصر. دوباره تلاش کن، دقیقاً همین چرخه یعنی برنامه‌نویسی.");
        }
      }
      if (!buffer.trim() && !testCode) setOut("برنامه بدون خطا اجرا شد، ولی چیزی چاپ نکرد. با print خروجی بگیر.");
      p.onSave(p.code);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setErr(msg.includes("script") || msg.includes("fetch") ? "موتور پایتون دانلود نشد؛ اینترنت را بررسی کن و دوباره «اجرا» را بزن." : msg);
    } finally { setBusy(""); }
  }

  const sync = () => { const t = taRef.current; if (!t) return; if (preRef.current) { preRef.current.scrollTop = t.scrollTop; preRef.current.scrollLeft = t.scrollLeft; } if (numRef.current) numRef.current.scrollTop = t.scrollTop; };
  const editorCls = "codebox m-0 p-4 text-[13.5px] leading-6 whitespace-pre";

  return (
    <section className="pt-6">
      <h2 className="text-3xl font-black">آزمایشگاه پایتون</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">پایتون واقعی، همین‌جا در مرورگرت — بدون نصب هیچ‌چیز. NumPy، Pandas، Matplotlib و scikit-learn هم در دسترس‌اند؛ کدت خودکار ذخیره می‌شود.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {examples.map((e) => (
          <button key={e.id} aria-label={`مثال ${e.title}: ${e.desc}`} onClick={() => { p.setCode(e.code); setChallenge(null); setOut(""); setErr(""); setImgs([]); setNotice(e.desc); }}
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold hover:border-cyan-300/50 hover:text-cyan-200">{e.title}</button>
        ))}
      </div>

      {ch && (
        <div className="mt-4 rounded-[22px] border border-violet-300/30 bg-violet-400/10 p-5">
          <p className="text-xs font-black text-violet-300">چالش {ch.level} {p.passed.includes(ch.id) ? "· ✓ رد شده" : ""}</p>
          <h3 className="mt-1 font-extrabold">{ch.title}</h3>
          <p className="mt-1 text-sm leading-7 text-slate-200">{ch.task}</p>
        </div>
      )}

      <div className="mt-4 overflow-hidden rounded-[24px] border border-white/12 bg-[#05070f] shadow-[0_0_50px_rgba(34,211,238,.08)]">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-3">
          <span dir="ltr" className="codebox me-auto text-xs font-bold text-[var(--dim)]">main.py · Python 3.12</span>
          <button onClick={() => { p.onSave(p.code); setNotice("کدت ذخیره شد ✓"); }} className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm font-bold">ذخیره</button>
          <button onClick={async () => { try { await navigator.clipboard.writeText(p.code); setNotice("کد کپی شد ✓"); } catch { setNotice("کپی خودکار نشد؛ کد را دستی انتخاب کن."); } }} className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm font-bold">کپی</button>
          <button onClick={() => { p.setCode(ch ? ch.starter : (examples[0]?.code ?? "")); setOut(""); setErr(""); setImgs([]); }} className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm font-bold">بازنشانی</button>
          <button onClick={() => { p.setCode(""); setOut(""); setErr(""); setImgs([]); }} className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm font-bold">پاک کردن</button>
          <button disabled={!!busy || !p.code.trim()} onClick={() => void run()} className="rounded-full bg-emerald-400 px-6 py-2 font-black text-slate-950 shadow-[0_0_25px_rgba(52,211,153,.35)] disabled:opacity-40">▶ اجرا</button>
          {ch && <button disabled={!!busy} onClick={() => void run(ch.test)} className="rounded-full bg-violet-400 px-5 py-2 font-black text-slate-950 disabled:opacity-40">بررسی چالش ✓</button>}
        </div>
        <div dir="ltr" className="relative flex h-[420px]">
          <div ref={numRef} aria-hidden className="codebox w-11 shrink-0 overflow-hidden border-r border-white/10 bg-white/[.02] py-4 text-right text-[13.5px] leading-6 text-slate-600">
            {Array.from({ length: lines }, (_, i) => <div key={i} className="pe-2.5">{i + 1}</div>)}
          </div>
          <div className="relative min-w-0 flex-1">
            <pre ref={preRef} aria-hidden className={`${editorCls} pointer-events-none absolute inset-0 overflow-hidden text-slate-100`}>{highlight(p.code)}{"\n"}</pre>
            <textarea ref={taRef} aria-label="ویرایشگر کد پایتون" value={p.code} spellCheck={false} autoCapitalize="off" autoCorrect="off"
              onChange={(e) => p.setCode(e.target.value)} onScroll={sync}
              onKeyDown={(e) => {
                if (e.key === "Tab") {
                  e.preventDefault();
                  const t = e.currentTarget, s = t.selectionStart;
                  p.setCode(p.code.slice(0, s) + "    " + p.code.slice(t.selectionEnd));
                  requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 4; });
                }
              }}
              placeholder="# کد پایتونت را اینجا بنویس"
              className={`${editorCls} absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent text-transparent caret-cyan-300 outline-none placeholder:text-slate-600`} />
          </div>
        </div>
      </div>

      <label className="mt-3 block text-xs font-bold text-[var(--dim)]">ورودی برنامه — هر خط، یک input() (اگر کدت input ندارد، بی‌اثر است)
        <input dir="ltr" value={stdin} onChange={(e) => setStdin(e.target.value)} className="codebox glass mt-1 w-full rounded-2xl px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400" /></label>

      {busy && <p role="status" className="mt-4 rounded-2xl border border-cyan-300/25 bg-cyan-400/10 p-4 text-sm font-bold text-cyan-200">{busy}</p>}
      {notice && !busy && <p role="status" className="mt-4 text-sm font-bold text-emerald-300">{notice}</p>}

      {(out || err) && (
        <div className="mt-4 overflow-hidden rounded-[24px] border border-white/10 bg-black/60">
          <p className="border-b border-white/10 px-5 py-2.5 text-xs font-black text-[var(--dim)]">کنسول خروجی</p>
          {out && <pre dir="auto" className="codebox max-h-96 overflow-auto whitespace-pre-wrap p-5 text-[13.5px] leading-6 text-emerald-100" style={{ textAlign: "start" }}>{out}</pre>}
          {err && <pre dir="auto" className="codebox max-h-96 overflow-auto whitespace-pre-wrap border-t border-rose-400/20 bg-rose-400/[.06] p-5 text-[13px] leading-6 text-rose-200" style={{ textAlign: "start" }}>{err}</pre>}
        </div>
      )}
      {imgs.map((src, i) => <img key={i} src={`data:image/png;base64,${src}`} alt={`نمودار ساخته‌شده با کد تو، نمودار ${fa(i + 1)}`} className="mt-4 w-full rounded-[24px] border border-white/10 bg-white" />)}

      <h3 className="mt-12 text-2xl font-black">چالش‌های کدنویسی</h3>
      <p className="mt-1 text-sm text-[var(--dim)]">مثل تمرین‌های CS50: صورت مسئله، تست پنهان و نمرهٔ خودکار. {fa(p.passed.length)} از {fa(challenges.length)} چالش را رد کرده‌ای.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {challenges.map((c, i) => (
          <button key={c.id} aria-label={`چالش ${c.title}`} onClick={() => { setChallenge(c.id); p.setCode(c.starter); setOut(""); setErr(""); setImgs([]); setNotice(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className={`glass rounded-[22px] p-5 text-right transition hover:border-violet-300/50 ${challenge === c.id ? "border-violet-300/60" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-violet-300">چالش {fa(i + 1)} · {c.level}</span>
              {p.passed.includes(c.id) && <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">✓ رد شده</span>}
            </div>
            <h4 className="mt-1.5 font-extrabold">{c.title}</h4>
            <p className="mt-1 line-clamp-2 text-sm text-[var(--dim)]">{c.task}</p>
          </button>
        ))}
      </div>
      {p.saved && p.saved !== p.code && (
        <button onClick={() => { p.setCode(p.saved); setChallenge(null); }} className="mt-5 rounded-full border border-cyan-300/40 px-5 py-2 text-sm font-bold text-cyan-200">برگرداندن آخرین کد ذخیره‌شده‌ام</button>
      )}
    </section>
  );
}
