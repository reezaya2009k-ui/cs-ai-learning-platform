<div align="center">

<img src="./assets/banner.svg" width="100%" alt="CS & AI PLATFORM — From zero to university readiness — in Persian" />

# 🎓 CS & AI PLATFORM

**From zero to university readiness — in Persian**

![TypeScript](https://img.shields.io/badge/TypeScript-Client-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Python](https://img.shields.io/badge/Python-Lab-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Lessons](https://img.shields.io/badge/Lessons-48-2563eb?style=for-the-badge)
![Persian](https://img.shields.io/badge/Persian-RTL-00b4d8?style=for-the-badge)

**[Features](#features)** · **[Architecture](#architecture)** · **[Quick Start](#quick-start)** · **[Roadmap](#roadmap)** · **[Ecosystem](#ecosystem)**

</div>

---

> پلتفرم فارسی آموزش صفر تا صد کامپیوتر و هوش مصنوعی در سطح دانشگاهی؛ ۸ فصل و ۴۸ درس، آزمایشگاه پایتون داخل صفحه، چالش کدنویسی با نمرهٔ خودکار و آزمون‌های مفهومی سخت.

<a id="features"></a>

## ✨ Features

| | |
|---|---|
| 📚 8 chapters · 48 lessons | From computer basics to LLM, RAG and agents |
| 🧪 In-page Python lab | Write, run and debug Python without leaving the lesson |
| 🏆 Auto-graded challenges | 8 coding challenges with instant scoring |
| 🧠 Deep theory | Intuition, formulas and reasoning at university level |
| 📈 Progress dashboard | Chapter quizzes, notes and a six-month roadmap |
| 📖 Glossary | Persian explanations of core CS/AI terms |

<a id="architecture"></a>

## 🏗️ Architecture

```mermaid
flowchart LR
    L[48 Lessons] --> P[Python Lab]
    L --> Q[Quizzes & Challenges]
    P --> G[Auto Grading]
    Q --> D[Progress Dashboard]
    D --> R[Six-Month Roadmap]
```

<a id="quick-start"></a>

## 🚀 Quick Start

The platform is a TypeScript/React client with a server API and an in-browser Python laboratory (Pyodide).

```bash
# inspect the available scripts
cat package.json
```

Lessons, challenges and progress are designed to be preserved across sessions.

<a id="roadmap"></a>

## 🗺️ Roadmap

- [ ] More university-level problem sets
- [ ] Spaced-repetition review cards
- [ ] Project studio with guided capstones
- [ ] Certificate-ready final assessment

<a id="ecosystem"></a>

---

<div align="center">

### Part of one connected ecosystem

[PERSIAN NEXUS AI](https://github.com/reezaya2009k-ui/persian-nexus-ai) ·
[Fighter Empire](https://github.com/reezaya2009k-ui/fighter-empire) ·
[GLOBAL DOMINION](https://github.com/reezaya2009k-ui/global-dominion-rise-of-nations) ·
[CS & AI Platform](https://github.com/reezaya2009k-ui/cs-ai-learning-platform) ·
[AI BUSINESS OS](https://github.com/reezaya2009k-ui/ai-business-os) ·
[Neon Fighter](https://github.com/reezaya2009k-ui/neon-fighter) ·
[Counter: Desert Ops](https://github.com/reezaya2009k-ui/counter-desert-ops)

**Built by Mohammad Javad** · [Stay connected on Telegram: @Mmd_9946](https://t.me/Mmd_9946)

<sub>Real over decorative — working systems, clean interfaces, honest limits.</sub>

</div>

## Protocol constants

Curriculum and learner-state metadata lives in `client/src/constants.ts`.
`App.tsx` consumes the protocol version in its React Query cache key and the
shared stale-time value, so protocol changes cannot silently reuse stale
learner state.
