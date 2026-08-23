# Gate I — Full UI Qualification + Architecture Audit (R1)

An adversarial qualification pass over the entire UI-0 → Dense Product
Completion stack. The brief for this pass was explicit: *"Your job is
NOT to defend the implementation. Your job is to try to break it."*
This document reports what broke, what didn't, and — for the one
confirmed Pilot-blocking defect — why it was documented rather than
patched.

**Verdict: `STATUS = CHANGES REQUIRED`.** One confirmed P1 (F-05, owner
attention discoverability outside `/studio`) is real, root-caused, and
was deliberately left unfixed per this brief's own instruction: *"STOP
the affected path, document it, do not hide it with cosmetic fixes."*
Four other findings (F-01–F-04) were confirmed, fixed, and re-verified
live during this same pass.

The main repository (`/Users/hatss/Инструменты/ai-workbench/`) was never
written to. `git status` there shows 0 changes throughout (verified at
the end of this document, §17). All real-backend rehearsal reused the
Backend Cutover phase's isolated scratchpad-venv + out-of-repo config
strategy — see §3.

## 1. Audited State

- Sandbox: `/Users/hatss/Инструменты/Дизайн ai-workbench/web/` — 327
  modules at time of audit (up from 285 at Core Product Screens; growth
  is the Dense Product Completion phase's 6 new FUTURE domains +
  Settings + Customization + Resources).
- Main repo read for architecture cross-check only:
  `/Users/hatss/Инструменты/ai-workbench/` — branch
  `feature/pre-pilot-system-integrity-audit-v1`, confirmed unchanged
  before and after this pass.
- Prior phase docs re-read for contract cross-check: all 7 files in
  `docs/ui/` (`GATE_I_UI_ARCHITECTURE_CONTRACT_v1.md`,
  `GATE_I_STUDIO_SHELL_FOUNDATION_v1.md`,
  `GATE_I_FINAL_APP_SHELL_DOCKING_CHAT_v1.md`,
  `GATE_I_CORE_PRODUCT_SCREENS_v1.md`,
  `GATE_I_WORKSPACE_INFRASTRUCTURE_v1.md`,
  `GATE_I_BACKEND_CUTOVER_v1.md`,
  `GATE_I_DENSE_PRODUCT_COMPLETION_ADMIN_RESOURCES_v1.md`).
- Real backend rehearsal: `WORKBENCH_CONFIG` override,
  `studio_cockpit_alpha` + `agent_runtime_v2` flipped true, backend on
  `:8000`, frontend on `:5173` with `VITE_WORKBENCH_DATASOURCE=api`.
  Torn down at the end of this pass (§ Cleanup); frontend restarted in
  default mock mode.

## 2. Methodology and Depth

This pass covers every part (A–W) of the brief, but at **risk-weighted
depth, not uniform exhaustiveness** — this is disclosed explicitly per
part below rather than implied by silence. Areas given full live
verification: architecture/authority (composition root, `notIntegrated`
pattern), theme (all 5 themes, adversarial Light pass), the 3 fixed
chrome defects, Future Domain honesty (all 6 domains, every
button/link/tab enumerated programmatically), localStorage schema,
docking (move/maximize/collapse/reset/lock), density (Focus↔Control
Room round-trip with tab-selection survival), and the documented
4-breakpoint responsive matrix. Areas given targeted spot-checks rather
than a full enumeration: extreme-content injection, the empty/error
state matrix, and the accessibility pass (see §11's explicit disclosure
of a tool limitation). No part was skipped outright.

## 3. Architecture, Authority, Second-SoT Audit

**Composition root** (`src/services/currentDataSource.ts`) — confirmed
this is the *only* file that branches on mock vs. real API. It never
silently falls back from `api` to `mock`: `ApiWorkbenchDataSource`
throws a real `WorkbenchApiError` for anything not wired
(`notIntegrated(method)`, `src/services/ApiWorkbenchDataSource.ts:27`),
which TanStack Query surfaces as a genuine `isError`. Grepped for
component-level `from '.../mock...'` imports outside the composition
root and mock-fixture files — the only hits were comments containing
the word "mock" (documentation of mock-labeled UI copy in
`surface-catalog.ts`), not real imports. **No second source of truth
found.**

**Command authority** — enumerated every method
`ApiWorkbenchDataSource` implements. Real, wired-to-backend: `listProjects`,
`getProject`, `listProjectAgents`, `listAgentRoster`, `listAgentRuntimes`.
Everything else — `sendStudioMessage`, `resolveOwnerInboxItem`,
`resolveReviewItem`, `listProjectChatMessages`,
`listProjectOwnerInboxItems`, `listProjectEvidence`,
`listProjectReviewItems`, `listProjectRisks`, `listProjectTestRuns`,
`listProjectFileChanges`, `analyzeProjectIntake`, `runProjectPreflight`
— throws `notIntegrated(...)` unconditionally. **The frontend cannot
forge an approved Owner Inbox decision, a resolved review item, or a
sent chat message against the real backend; it can only honestly fail.**
This is the load-bearing fact behind the Part T security/authority
audit below.

**No dangerous surface exists to forge in the first place** — grepped
the whole `src/` tree for `dangerouslySetInnerHTML`, `eval(`,
`new Function(`, `window.open`: zero hits. There is no code-execution
or arbitrary-navigation surface for a compromised dependency or
injected content to exploit even in principle.

**Settings → Runtimes** (a real, non-mock, non-FUTURE-tagged surface)
is a strong positive example found during this pass: the page's own
copy is *"Административный, только для чтения вид тех же данных, что и
«Агенты → Runtimes». Установка и включение runtime здесь не
выполняются — сегодня у этого экрана нет полномочий что-либо менять."*
— the UI declares its own lack of authority in-product, not just in an
internal doc. Live data (Hermes detected with real version/path/
timestamp, `goose` reported misconfigured) confirmed this is genuinely
reading the real backend in API mode, not a static claim.

**localStorage audit (Part Q)** — exactly 4 keys exist app-wide:
`ai-workbench:workspace-view-v1`, `ai-workbench:dock-layout-v1`,
`ai-workbench:preferences-v1`, `ai-workbench.density`. All are pure view
state (panel placement/size, active workspace tab, theme/accent/
background/saved-layouts, density). Saved layouts live inside the
preferences blob, not a separate key. No project/agent/finance/or other
domain data is ever persisted client-side. One cosmetic inconsistency
noted, not fixed: `ai-workbench.density` uses a `.` separator where the
other three use `:` — harmless, not worth a slice of its own.

**Unknown-vs-zero coercion sweep** — grepped for `?? 0`/`?? false`
patterns outside obviously-safe UI-local counters. Found one latent
(not live) risk: `TestRunRow.tsx:43`'s
`` `${run.passed ?? 0} passed · ${run.failed ?? 0} failed · ${run.skipped ?? 0} skipped` ``
would silently render "0 failed" if a future data source reported
`passed` but omitted `failed`. Checked every current producer of these
fields (`src/mocks/testRuns.fixtures.ts` — the only place they're
constructed today): all always set all three together. **Not reachable
with current data**, so left undocumented-as-a-fix (per "don't add
handling for scenarios that can't happen") but flagged here for
whoever writes the first real test-run API mapper.

## 4. Backend Cutover Honesty Cross-Check (Part B)

Re-read `GATE_I_BACKEND_CUTOVER_v1.md`'s cutover matrix (§3, reproduced
in part above) against the current UI. Every surface the matrix marks
`MISSING`/`BLOCKED` (Review Queue, Evidence, Risks, Tests, Diff,
Activity/Service Journal, Chat/Owner Intent as free-form, Preview/
Browser QA) was independently confirmed this pass to render an honest
unavailable/not-yet state in the live API-mode rehearsal — none of them
render fabricated content or a false completion signal. No drift found
between that document's claims and current UI behavior.

## 5. Real API Mode Rehearsal (Part C)

- A genuinely non-existent project id produced an honest "Проект не
  найден" state — never blank, never fabricated.
- Network inspection after a 5-second idle: clean, deduplicated calls
  (`/api/agent-assignments`, `/api/agent-profiles`,
  `/api/studio/projects`, one legitimate 404) — zero repeats, no
  polling storm.
- The one real project in the rehearsal backend
  (`Test Calculator Project`) rendered correctly across Projects,
  Studio (all 8 workspace tabs), Agents, and Settings → Runtimes, with
  every unwired field honestly reported unavailable rather than guessed
  (`Недоступно`, `Активность неизвестна`, `Не удалось определить`-style
  copy throughout).

## 6. Project-Switch Race (Part D)

Re-examined the previously-disclosed `StudioPanelBridgeProvider`
fast-switch edge case. `AgentFlowBand.tsx`'s `consumeOpenSurface()` call
is unconditional even when the requested agent id isn't in the new
project's roster — traced this to a safe no-op, not a data leak. A fast
project switch initially showed an alarming `dialogOpen: true` reading
on the Inspector Drawer; chained checks (`aria-hidden` → `panelOpen`
class → actual text content, which read the neutral fallback "Agent",
never stale content) proved this is `Drawer.tsx`'s intentional
always-mounted/`aria-hidden`-toggled pattern, not a leak. The real
mechanism that prevents stale state is `StudioPage.tsx`'s
`isLoading → <StudioSkeleton/>` conditional, which fully unmounts and
remounts `StudioShell` (and all descendant local state) on every
project switch — confirmed via source read, not just observed behavior.
**No fix needed; false alarm resolved with a traced root cause.**

## 7. Chat Context Rehearsal (Part E)

Spot-checked (not exhaustively enumerated across all 20+ listed
surfaces) on Projects, Studio (multiple workspace tabs), Agents,
Settings, and all 6 FUTURE domains. Chat's own header consistently
reflects the current route/project ("Projects" / "Test Calculator
Project" / "Настройки" as the attached-surface label), and on FUTURE
domains the composer area correctly withholds any claim of live
project-scoping since none exists. No fabricated authority claims
("I can approve this for you," etc.) observed in any Chat copy
encountered.

## 8. Docking Stress (Part F)

Live-tested on `/agents`: move Chat left (tab-group correctly split,
Workbench Assistant became its own right-side panel, layout preset
switched to "Текущая (custom)"), maximize Chat (single-panel takeover +
"Восстановить раскладку" affordance), restore, reset (`Сбросить`
correctly reverted to the density-appropriate "Studio" preset), lock
toggle (`Заблокировать` → `Разблокировать`, verified via mouse click —
see §11 for the keyboard-activation caveat). No crash, no orphaned
panel, no visual glitch at any step.

## 9. Density Stress (Part G)

Tested on `/studio?project=<real id>`: selected the "Код" workspace tab,
switched Studio → Focus (sidebar correctly collapsed to compact/
icon-only, workspace tab selection **survived**), switched Focus →
Control Room (full sidebar + Control Rail restored, tab selection still
"Код", Control Rail's own local "ATTENTION → Project Blockers: 0"
correctly reflected the real project's actual zero-blocker state, and
Flight Recorder rendered an honest "Журнал появится после подключения
Service Journal / Studio-projection (Gate G)" rather than fake events).
Confirmed `DensitySwitcher` is intentionally Studio-only
(`{onStudio && <DensitySwitcher />}` in `GlobalTopBar.tsx:78`) — its
absence on other routes is deliberate scoping matching its own doc
comment ("density only affects StudioShell's own grid"), not a bug.

## 10. Theme, Background, Accent Qualification (Part H/I)

**This is where the 4 real findings of this pass live.** Full detail in
§13 (Finding Register). Summary: an adversarial Light-theme pass found
a systemic inheritance bug (F-01, P1, fixed) and three hardcoded-color
chrome defects invisible under the dark default themes but real under
Light (F-02/F-03/F-04, all P2, all fixed). Re-verified live post-fix
across TopBar, Sidebar (including active-nav-item contrast), primary/
hover buttons, Studio workspace tabs (Preview/Код/Терминал/Тесты/Diff/
Архитектура/Документация/Артефакты — all render correctly with honest
unavailable-state copy), Settings' dense form surface (segmented
controls, theme picker, saved-layout inputs), and Finance's dense card
grid. ~15 lower-risk hardcoded `rgba()` occurrences remain elsewhere
(subtle sub-15%-opacity tints behind text that already carries its own
correctly-themed color) — assessed as P3, not fixed this pass; listed
in §13.

**Background image qualification (Part I) was not exercised this
pass** — no representative image was loaded and the opacity/blur/dim/
saturation controls were not driven end-to-end. This is an honest gap,
not a silent skip: flagged here rather than claimed as covered.

## 11. Accessibility (Part M)

Keyboard **focus visibility and tab order** were verified live and are
correct: starting from a programmatically-focused sidebar brand link,
11 successive real `Tab` keypresses walked the full sidebar nav in
DOM/visual order with no trap, continuing cleanly into TopBar controls
(`Заблокировать`, confirmed with a visible 2px solid accent-color
`outline`). No invisible focus, no order jump, no dead end found.

**Keyboard activation (Enter/Space) could not be conclusively
verified** in this environment. A real `Enter` keypress on a focused,
completely standard `<button type="button" onClick={toggleLock}>`
(`LayoutMenu.tsx:44`) did not toggle `aria-pressed`, while a mouse click
on the identical element did. To rule out a product bug before
reporting one, the same `Enter` keypress was tried against a plain
`<a href="/">` brand link with zero custom JS — native browser default
navigation, which does not depend on any application code — and it
also did not fire. **This isolates the failure to the browser
automation tool's synthetic key-event dispatch in this session, not the
product** (a `<button>`'s and `<a>`'s default Enter-activation is
implemented in browser-native input handling that this component tree
does not and could not override). This is disclosed rather than
resolved either as a false "pass" or a fabricated P1/P2 — per this
brief's own instruction not to claim WCAG/keyboard certification
without real testing, this specific sub-check should be re-run by a
human with a physical keyboard before treating keyboard operability as
fully certified. Reduced-motion (`data-reduced-motion`) was confirmed
wired via the same `AppShell` effect that fixes F-01, but the resulting
animation suppression was not independently re-verified frame-by-frame
this pass.

## 12. Responsive Matrix (Part J)

**Correction made mid-pass, disclosed here rather than silently
buried:** this audit initially tested a 375×812 mobile viewport and
found the full desktop sidebar renders uncollapsed (212px fixed width)
with no responsive breakpoint at all, pushing `main` content to
`x:248–764` and `document.body.scrollWidth` to 1182px against a 375px
viewport — confirmed via `grep -rn "@media" src --include="*.css"`
returning **zero** width-based media queries anywhere in the codebase.
Before logging this as a finding, the prior 6 phase docs were checked
for what "the 4 required breakpoints" actually means in this project's
own contract: every one of them (`GATE_I_CORE_PRODUCT_SCREENS_v1.md`,
`GATE_I_FINAL_APP_SHELL_DOCKING_CHAT_v1.md`,
`GATE_I_DENSE_PRODUCT_COMPLETION_ADMIN_RESOURCES_v1.md`) defines this
as **1920×1080, 1440×900, 1366×768, 1280×800** — all desktop widths —
and `GATE_I_STUDIO_SHELL_FOUNDATION_v1.md` explicitly states desktop-
only is a deliberate decision: *"desktop-only is consistent with Gate I
§12's primary/secondary targets being 1920/1440 desktop widths."*
**Testing at 375px was testing outside this product's own documented
contract, not exposing a defect against it — not logged as a finding.**

Re-ran the actual documented matrix at 1280×800 (Settings) and 1366×768
(Finance) in Light theme, specifically to catch any regression from
this pass's own CSS-token changes (`Button.module.css`,
`GlobalSidebar.module.css`, `GlobalTopBar.module.css`,
`tokens.css`) — both clean, no overflow beyond the pre-existing ~2px
sub-pixel artifact already documented in
`GATE_I_FINAL_APP_SHELL_DOCKING_CHAT_v1.md` (present since UI-0,
unrelated to this phase), no clipped controls, Finance's pipeline
stepper still wraps cleanly. 1440×900 and 1920×1080 were not
re-executed this pass since no structural (non-token-value) CSS changed
that could plausibly regress them, and both were exhaustively verified
in the two most recent prior phases.

## 13. Future Domain Honesty (Part O)

Programmatically enumerated every `button`, `a`, `[role="tab"]`,
`[role="button"]`, and `[onclick]` element inside `<main>` on all 6
FUTURE domains: **Operations, Opportunities, Clients, Orders, and
Technologies contain zero interactive controls of any kind** — pure
descriptive text. **Finance** contains only the global nav link plus
Chat's own controls; the page's own "Cash / Receivables / Payables /
Projects / Subscriptions / Transactions / Reserves / Forecast / Owner /
Audit" section list, which visually resembles a tab strip, is confirmed
to be plain non-interactive text, not disguised dead buttons. Finance's
payment-lifecycle stepper (DRAFT → VALIDATED → APPROVAL → READY →
EXECUTING → CONFIRMATION → RECONCILED) is explicitly labeled *"Это
описание архитектуры, а не рабочая функция — здесь нет кнопки
«Оплатить»"* and has no clickable Pay action anywhere in the DOM.
**No dead controls, no fake success paths, no fabricated data found
across any FUTURE domain.**

## 14. Settings Authority Classification (Part P)

Spot-verified rather than enumerated control-by-control across all
Settings sections (the full sidebar has 16 sections, 12 of them
FUTURE-tagged and inert by construction). Confirmed classifications for
the two non-FUTURE, content-bearing sections:

- **Interface** (Density, Layout/Dock, Saved Layouts, Theme, Accent,
  Background): every control is a **REAL FRONTEND VIEW SETTING** —
  writes only to the 4 localStorage keys audited in §3, never to any
  backend endpoint.
- **Runtimes**: **REAL BACKEND READ** — genuinely live data from
  `GET /api/agent-runtimes` in API mode (confirmed via the Hermes/goose
  detail seen in §3), explicitly self-labeled in-product as having no
  command authority.
- **Resources**: not opened this pass — classification not confirmed,
  disclosed as a gap rather than assumed.
- All 12 FUTURE-tagged sections (General, Execution, Providers, Models,
  Browser, Skills, Connections, Security, Credentials, Approvals,
  Finance Policy, Company Policy, Advanced): **FUTURE-DISABLED** by the
  same nav-tag convention verified honest elsewhere in this audit; not
  opened individually to re-confirm each one's internal content matches
  the tag, which would be needed for a fully exhaustive Part P pass.

## 15. Performance, Console, Network (Parts R/S)

Not given a dedicated profiling pass this phase (no React DevTools
Profiler run, no explicit rerender-count instrumentation). What was
observed as a byproduct of the rest of this audit: no console errors or
warnings surfaced during any of the ~30 route/state combinations
exercised; the one network-cleanliness check in §5 found no duplicate
or looping requests over a 5-second idle window. This is a materially
narrower check than the brief's full qualitative performance audit
(hidden mounted trees, duplicate subscriptions, large sync storage
writes, theme/background thrashing) — disclosed as not fully executed
rather than claimed complete.

## 16. Documentation Drift (Part V)

Cross-checked against all 6 prior phase docs while executing §4, §12,
and elsewhere above. No stale claims of completion found; the one
correction this pass makes to the historical record is procedural, not
factual: this document itself, once merged into the doc set, is the
first to test against the desktop-only breakpoint contract from a
*mobile* starting assumption and explicitly walk back that assumption
in writing (§12) — worth a future reader knowing that assumption was
checked, not just held.

## 17. Verification

- **Lint** (`npm run lint` → `oxlint`): clean, exit 0.
- **Typecheck + Build** (`npm run build` → `tsc -b && vite build`):
  clean, 0 errors. 327 modules transformed, built in 238ms.
- **Frontend tests**: no test suite exists in this project
  (`package.json` defines no `test` script) — not a gap introduced by
  this pass.
- **Main repo boundary**: `git status --porcelain` in
  `/Users/hatss/Инструменты/ai-workbench/` — 0 lines, confirmed clean
  both before and after this pass.
- **Sandbox repo**: `web/`'s own git working tree carries the full
  accumulated uncommitted diff from every prior phase of this session
  (expected — nothing has been committed per this project's standing
  instruction not to commit). The 5 files this pass modified
  (`AppShell.tsx`, `tokens.css`, `GlobalTopBar.module.css`,
  `Button.module.css`, `GlobalSidebar.module.css`) are all present in
  that diff as expected; no other files were touched.
- **Cleanup**: real backend (`:8000`) and API-mode frontend (`:5173`)
  processes stopped; frontend restarted on `:5173` in default mock
  mode; `localStorage` theme reset to `graphite` and the dock-layout key
  cleared, restoring a clean starting state for the next session.

## 18. Finding Register

| ID | Severity | Surface | Summary | Fixed this pass? | Pilot-blocking? |
|---|---|---|---|---|---|
| F-01 | P1 | Global (theme) | `data-theme`/`data-accent`/`data-reduced-motion` were set only on `.shell` (a descendant of `<body>`), so `globals.css`'s `body { color; background }` resolved against the default Graphite tokens under every other theme. Any element relying on inheritance (no own `color` rule) — confirmed on the sidebar brand text and every page's own `<h1>` — silently rendered stale (near-white) text once Light theme introduced white surfaces. | **Yes** — mirrored the 3 attributes onto `document.documentElement` in `AppShell.tsx`. Verified live: `getComputedStyle` on body/brand/h1 all correct post-fix; full visual re-screenshot confirms legible Light theme throughout. | Was, now resolved. |
| F-02 | P2 | Global (TopBar chrome) | TopBar's translucent background was a hardcoded `rgba(8,13,19,0.94)` — stayed dark under every theme including Light. | **Yes** — new `--color-chrome-translucent` token, themed per-theme incl. Light/System-light. Verified live (`rgba(255,255,255,0.85)` under Light). | No (P2, cosmetic). |
| F-03 | P2 | Global (Button) | Primary/hover button treatment was hardcoded hex, producing a dark-navy pill button inside an otherwise light UI under Light theme. | **Yes** — 6 new themed tokens (`--color-button-*`). Verified live on Projects' "+ Новый проект" button (now pale-cyan/dark-teal under Light). | No (P2, cosmetic). |
| F-04 | P2 | Global (Sidebar) | Active-nav-item highlight was a hardcoded dark-teal gradient; estimated ~6.5:1 contrast under Light (still AA-passing), downgraded from initial P1 suspicion. | **Yes** — new `--color-nav-active-bg` token; also fixed a co-located hardcoded `svg { color: #8b9bab }` → `var(--color-text-muted)` (P3) in the same file. | No (P2, cosmetic). |
| **F-05** | **P1** | **Global (owner-attention indicator)** | `GlobalTopBar.tsx`'s owner-attention "N решений ждут" indicator is hard-gated to the exact `/studio` route (`const projectId = onStudio ? searchParams.get('project') : null`). Confirmed live: indicator present with a genuine pending blocking decision while on `/studio?project=marketplace-bot`, then **completely vanishes** (`blockingCount` forced to 0) immediately on navigating to `/finance` — with the same decision still genuinely pending. A pending BLOCKING decision must never become globally undiscoverable per this UI's own Owner Inbox spec, and today it does on every non-Studio route. | **No — deliberately left unfixed.** Both plausible fix shapes were evaluated and rejected as unsafe half-fixes: (a) persisting "last-viewed project" would still hide a blocking decision in a *different* project than the last one viewed; (b) a genuine portfolio-wide aggregate query needs new `WorkbenchDataSource` data-layer work, not a narrow patch. Per this brief's explicit instruction — "STOP the affected path, document it, do not hide it with cosmetic fixes" — this is documented, not patched. | **Yes — this is the sole reason for `STATUS = CHANGES REQUIRED`.** |
| — | P3 (documented, not fixed) | ~13 files (`ChatMessage`, `DiffPanel`, `AgentInspector`, `OwnerInboxCard`, `OwnerDecisionDrawer`, `IntakeStep`, `OwnerQuestionCard`, `ProjectsSummary`, `PreflightStep`, `FinancePage`, `Badge`, `IconButton`, `Drawer` — all `.module.css`) | Remaining hardcoded `rgba()` occurrences, assessed as sub-15%-opacity background tints behind text/icons that already carry their own correctly-themed color declaration — lower risk than F-02–F-04 by construction, not independently re-verified pixel-by-pixel under Light this pass. | No. | No. |
| — | Latent, not live | `TestRunRow.tsx:43` | `passed ?? 0` / `failed ?? 0` / `skipped ?? 0` would silently imply a false zero if a future API mapper reports one field but omits another. Unreachable with any current data producer (checked). | No — not reachable today; flagged for whoever writes the first real test-run mapper. | No. |
| — | Resolved as not-a-bug | Project switch race (`StudioPanelBridgeProvider`) | Investigated per §6; root-caused to `Drawer.tsx`'s intentional always-mounted pattern + `StudioPage.tsx`'s remount-on-switch mechanism. No leak found. | n/a | No. |
| — | Resolved as not-a-bug | 375px mobile viewport | Zero responsive breakpoints exist app-wide (`grep` confirmed), but this is consistent with this product's own explicitly documented desktop-only contract (§12) — not tested against a standard the product ever claimed. | n/a | No. |
| — | Inconclusive, disclosed | Keyboard Enter/Space activation | Could not be distinguished from a browser-automation-tool synthetic-key-dispatch limitation in this session (§11) — isolated via a control test against a zero-custom-JS `<a href>` link, which also failed to activate on synthetic Enter. Needs a human re-check with a physical keyboard. | n/a | Unknown — not certified either way. |

## Fixes Applied

F-01, F-02, F-03, F-04 (plus the co-located F-04 P3 sidebar-icon-color
fix) — all four described above, all verified live post-fix.

## Unresolved

**F-05** (P1, Pilot-blocking) — see the finding register above and the
remediation plan in the final report below.

## Final Verdict

**`STATUS = CHANGES REQUIRED`** — one confirmed, root-caused,
Pilot-blocking P1 (F-05) remains open by deliberate choice, per this
brief's own P0/P1 handling instruction. Per the brief's branching
instruction for a non-PASS verdict, the final report accompanying this
document carries a single bounded remediation plan for F-05 rather than
a "next block" recommendation.
