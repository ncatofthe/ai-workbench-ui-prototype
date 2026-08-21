# AI Workbench — UI Prototype

A standalone, front-end-only prototype of **AI Workbench** — a control-plane
UI for orchestrating AI coding agents on a software project. It's a design
and interaction prototype: everything you see is real, working React UI,
but all the data behind it comes from an in-memory mock, not a real backend.
See [What's real vs. mocked](#whats-real-vs-mocked) below before you judge
it as a product.

This README is written so someone who has never touched the project can get
it running and understand what they're looking at — including step-by-step
instructions for **Windows**.

---

## 1. Quick start (Windows)

**You need Node.js installed first.** If `node -v` in a terminal already
prints something like `v20.x.x` or higher, skip to step 3.

1. **Install Node.js.**
   Go to **[nodejs.org](https://nodejs.org/)** and download the **LTS**
   installer (the left, bigger button). Run it, click through with defaults.
   This also installs `npm` automatically.

   Open a fresh **PowerShell** or **Command Prompt** window (search "cmd" or
   "PowerShell" in the Start menu) and check it worked:
   ```
   node -v
   npm -v
   ```
   You should see version numbers (Node 20 or newer). If PowerShell refuses
   to run `npm` with a message about "execution policy," see
   [Troubleshooting](#troubleshooting) below.

2. **Get the code.**
   - Easiest: on the GitHub page, click the green **Code** button →
     **Download ZIP**, then extract the ZIP somewhere (e.g. `Documents`).
   - Or, if you have Git installed:
     ```
     git clone <repo-url>
     ```

3. **Open a terminal in the project folder.**
   In File Explorer, open the extracted/cloned folder, then the `web`
   subfolder inside it. Click the address bar, type `cmd`, press Enter —
   that opens a terminal already pointed at the right folder. (In
   PowerShell/Terminal you can also just `cd` there manually.)

4. **Install dependencies and run it:**
   ```
   npm install
   npm run dev
   ```
   Wait for a line like `Local: http://localhost:5173/`, then open that
   address in your browser (Chrome/Edge/Firefox all work).

5. **To stop it:** go back to the terminal and press `Ctrl+C`.

That's it — no database, no API keys, no accounts, no internet connection
needed after `npm install`.

---

## 2. What this is — a tour

Open the app and you land on **Projects**: a portfolio of demo projects in
different states (active, waiting for you, in review, completed, paused,
archived). Click **"+ Новый проект"** to walk through the intake flow
(describe a project → AI-generated brief → answer a clarifying question →
environment preflight check), or open any existing project card to enter
**Studio**.

**Studio** is the main workspace for one project, split into:

- **Workspace** (center) — tabs for `Chat`, `Code`, `Terminal`, `Preview`,
  **`Tests`**, **`Diff`** (the last two are fully real in this prototype;
  the others are placeholders). `Chat` is a real project-scoped
  conversation with the (mock) team.
- **Project Pulse** (left) — status, work-item counts, and — critically —
  **owner attention**: does anything here need a decision from you right
  now.
- **Control Rail** (right) — collapsible sections:
  - **Project Team** — the agents working on this project (role, runtime,
    provider, model, current task — these are deliberately kept as
    separate facts, not blended into one label).
  - **Workbench Assistant** — ask it things like *"Что происходит с
    проектом?"* or *"Кто сейчас работает?"* and it answers from the same
    data you can already see elsewhere — it never invents an answer it
    can't back up, and it says so honestly when it doesn't know something.
  - **Owner Inbox** — real decisions that need you specifically (as
    opposed to Chat, which is just conversation).
  - **Review Queue** — submitted work waiting on a review decision, gated
    by whether its supporting evidence is actually current.
  - **Evidence** — test/build/QA results, each tagged with both a result
    (pass/fail/running/unknown) and a freshness (current/stale/unknown) —
    a passing test on stale evidence is never shown as equivalent to a
    fresh pass.
  - **Risks** — a short list of concrete, actionable risks (what could
    happen, why it matters, what to do about it) — never a bare "risk"
    label with nothing behind it.
- **Focus / Studio / Control** (top right) — three density modes. Focus
  hides everything but the workspace (for heads-down work) but still
  surfaces a pending decision if one exists; Control shows extra metadata
  everywhere; Studio is the default balance.

Try: send a message in Chat like *"Теперь используем SQLite вместо
PostgreSQL"* — the mock recognizes it as a requirement change, creates a
real Owner Inbox item, and you can Approve/Reject it from there.

---

## 3. What's real vs. mocked

This is a **frontend-only prototype**. There is no backend, no database, no
real AI model calls, and no network requests at all beyond loading the page
itself.

- All project/agent/chat/review/evidence/risk data comes from
  `src/mocks/*.fixtures.ts` — fixed, hand-written sample data, not
  generated live.
- "Sending a message," "approving a decision," "accepting a review" etc.
  all just update an **in-memory store that resets on every page reload**.
  Nothing is persisted anywhere (no localStorage for app data — only your
  Focus/Studio/Control display preference is remembered).
- The Workbench Assistant's answers are built by simple pattern-matching
  rules over the mock data, not by calling a real language model.
- Tabs like `Code`, `Terminal`, `Preview`, `Architecture`, `Docs`,
  `Artifacts` are intentionally unbuilt placeholders — they say so.

In short: this proves out the **interaction design and information
architecture** of AI Workbench, not a working product. Refreshing the page
resets everything back to the seed data.

---

## 4. Project structure

```
web/
├── src/
│   ├── app/            App shell, router, density (Focus/Studio/Control) state
│   ├── components/ui/  Shared primitives: Button, Badge, Drawer, Tooltip, …
│   ├── domains/         One folder per feature area:
│   │   ├── projects/     Projects list + New Project intake flow
│   │   └── studio/       Studio shell, Chat, Team, Assistant, Owner Inbox,
│   │                     Review/Evidence/Risks, Workspace tabs (Tests/Diff)
│   ├── mocks/           Fixture data + the one mock "backend" implementation
│   ├── services/        WorkbenchDataSource — the interface every screen
│   │                     talks to (mocked today, swappable for a real API
│   │                     later without touching any component)
│   ├── view-models/     TypeScript types for every piece of data the UI
│   │                     shows — the actual contract, independent of mocks
│   └── styles/          Design tokens (colors, spacing, type scale) + reset
├── package.json
└── vite.config.ts
```

## 5. Scripts

Run these from inside the `web` folder:

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload — use this |
| `npm run build` | Type-check and produce an optimized production build in `dist/` |
| `npm run preview` | Serve the `dist/` build locally (run `build` first) |
| `npm run lint` | Run the linter (oxlint) |

## 6. Troubleshooting

**"npm : File ... cannot be loaded because running scripts is disabled on
this system" (PowerShell)**
Windows blocks script execution by default. Either use **Command Prompt**
(`cmd`) instead of PowerShell, or run this once in PowerShell as
Administrator: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then
confirm with `Y`.

**Port 5173 already in use**
Something else is using it. Either close that program, or just run
`npm run dev -- --port 5174` and open the port it prints instead.

**`node -v` says something below v20, or the command isn't found at all**
Reinstall from [nodejs.org](https://nodejs.org/), choosing the LTS version,
and restart your terminal afterward (PATH changes need a fresh window).

**Blank page / errors in the browser after `npm run dev`**
Stop the server (`Ctrl+C`), delete the `node_modules` folder, run
`npm install` again, then `npm run dev`.

---

## 7. For whoever picks this up next

The architecture is intentionally strict about a few things worth
preserving if you extend it — see doc comments throughout
`src/view-models/*.ts` for the full reasoning, but in short:

- Never import `src/mocks/*` from a component — always go through a query
  hook that calls `src/services/currentDataSource`. That's the one seam a
  real backend integration would plug into.
- "Unavailable" and "zero" are different things everywhere in this app —
  don't collapse them.
- Every count/summary shown in more than one place (e.g. how many
  decisions are pending) is computed once, in one selector function, and
  reused — never recomputed separately in two components.
