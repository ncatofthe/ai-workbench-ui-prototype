# Gate I — Dense Product Completion + Administration + Customization + Resources (v1)

Makes AI Workbench feel like a coherent, finished desktop product: the
full long-term navigation (Studio/Resources/Control/Company/System) is
now visible with every future domain rendering a real, honest product
shell; Settings gained real administration surfaces (Interface/Runtimes/
Resources) and richer future-structure previews for the rest; a real,
working theme/accent/background/saved-layouts customization system was
built; and the Backend Cutover integration gaps are consolidated into one
tracked ledger so visual completion never hides them.

## 1. Final Long-Term IA

```
СТУДИЯ        Проекты · Studio                          (real)
РЕСУРСЫ       Агенты · Навыки                            (real)
КОНТРОЛЬ      Журнал · Операции                          (real / FUTURE)
КОМПАНИЯ      Возможности · Клиенты · Заказы · Финансы   (all FUTURE)
СИСТЕМА       Технологии · Настройки                     (FUTURE / real)
```

`contracts/module-registry.ts`'s `MODULE_REGISTRY` remains the single
navigation source — `GlobalSidebar` now renders via a new
`navModuleGroups()` selector (group headers + every module with a route,
ACTIVE/AVAILABLE and FUTURE alike) instead of the old ACTIVE/AVAILABLE-
only `visibleNavModules()` (kept, unused by any consumer today, for
contract stability). Every FUTURE module carries a real route, a real
icon (7 new hand-drawn icons added to `components/icons/Icon.tsx|:
operations/opportunities/clients/orders/finance/technologies/resources),
and a small "Future" tag — the same restrained-honesty pattern
`SettingsShell` already established for its 14 future sections, now
applied to the main sidebar.

## 2. Active vs. Future Module Map

| Module | State | Route | Real content? |
|---|---|---|---|
| Проекты | ACTIVE | `/projects` | yes |
| Studio | ACTIVE | `/studio` | yes |
| Агенты | AVAILABLE | `/agents/*` | yes (roster/roles/runtimes real, Workers honest-unavailable) |
| Навыки | AVAILABLE | `/skills` | shell real, 0 real skill instances |
| Журнал | AVAILABLE | `/journal` | shell real, 0 real Gate G data wired |
| Операции | FUTURE | `/operations` | shell only |
| Возможности | FUTURE | `/opportunities` | shell only |
| Клиенты | FUTURE | `/clients` | shell only |
| Заказы | FUTURE | `/orders` | shell only |
| Финансы | FUTURE | `/finance` | shell only |
| Технологии | FUTURE | `/technologies` | shell only |
| Настройки | AVAILABLE | `/settings/*` | Interface/Runtimes/Resources real, 13 sections honest-future |

## 3. Operations UX

`domains/operations/OperationsPage.tsx` — explicitly NOT Studio (a
distinction the page states directly): Studio builds products, Operations
interacts with external systems/infrastructure. Sections: Active,
Browser, Connections, Sessions, External Actions, Infrastructure,
Maintenance, Hosts. Uses the EXISTING `ConnectionView`/`ExternalSessionView`/
`ExternalActionView`/`HostView` contracts (`contracts/future-projections.ts`,
`contracts/host-resource.ts`) as its future data shape — no competing
`ExternalAction` canonical type was introduced; `ExternalActionIntent`
remains the real canonical concept a future "External Actions" projection
would read from.

## 4. Company UX

Four shells under `domains/company/`, all built on the shared
`FutureDomainShell` component (§17):

- **Opportunities** (`opportunities/OpportunitiesPage.tsx`) — the real
  8-stage funnel (`DISCOVERED → … → PROJECT CREATED`, `REJECTED` branch)
  as a `PipelineStepper`, future lead sources named as plain text (Kwork/
  Upwork/Telegram/website/email/manual/outbound/other), zero fit-
  percentage or margin numbers anywhere.
- **Clients** (`clients/ClientsPage.tsx`) — 11-section future IA
  (Contacts…Profitability), states the "client brand/audience/requirements
  override owner taste" policy as text, not a control.
- **Orders** (`orders/OrdersPage.tsx`) — commercial-object-above-
  StudioProject framing stated explicitly ("WON order → normal
  Studio-проект"), the change-order flow as a `PipelineStepper` (client
  request → analysis → bug/clarification/scope expansion → change order →
  decision → scope update → affected WorkItems) — never a second execution
  system.
- **Finance** (`finance/FinancePage.tsx`) — see §5.

## 5. Finance UX

The most constrained page by design. An amber `Finance Plane · NOT
ENABLED` status block states the bank-balance ≠ owner-withdrawable-money
distinction explicitly (client prepayments reserved until delivery/
acceptance, operating reserve and obligations subtracted first). The
future payment lifecycle (`DRAFT → VALIDATED → APPROVAL → READY →
EXECUTING → CONFIRMATION → RECONCILED`) is a `PipelineStepper` with an
explicit caption: "это описание архитектуры, а не рабочая функция — здесь
нет кнопки «Оплатить»." No number anywhere on this page is real — every
one of the 11 sections (Overview…Audit) is a structural description only.

## 6. Technology UX

`domains/technologies/TechnologiesPage.tsx` — evaluation pipeline
(`DISCOVER → SANDBOX → SECURITY → BENCHMARK → COMPATIBILITY → INDEPENDENT
REVIEW → CANARY`, branch `ADOPT / REJECT / QUARANTINE`), 9 sections
(Discoveries…Adoptions), and an explicit statement that Workbench does
not self-update today — when it does, execution runs through a normal
Studio project, never a hidden background process.

## 7. Settings / Admin UX

`SettingsShell`'s `REAL_SECTIONS` set grew from `{interface, runtimes}` to
`{interface, runtimes, resources}`. `SettingsUnavailableSection.tsx` now
carries richer `futureFields` for Providers/Models/Connections/Security/
Credentials/Browser (the sections the brief specifically names a future
shape for) — still the same one shared honest-unavailable component, not
6 new bespoke pages.

## 8. Providers / Models / Runtimes Distinction

Unchanged invariant, reinforced: Provider != Runtime != Model != Role.
Providers/Models remain honest-future (no real backend seam confirmed —
see Backend Cutover ledger, §18). **Runtimes is real** and, per Part O,
Agents/Runtimes (operational view) and Settings/Runtimes (admin view)
share the exact same `useAgentRuntimesQuery()` → `RuntimeTable` — verified
unchanged from the Backend Cutover phase, re-verified live against the
real backend this pass (§20) after this slice's UI changes.

## 9. Skills Administration

`domains/skills/SkillsPage.tsx` gained a page-level `PipelineStepper`
(`PROVENANCE → LICENSE → PERMISSIONS → DEPENDENCIES → NETWORK → SCRIPTS →
SECURITY → SANDBOX → CERTIFICATION → ENABLE`) and a one-line future add-
source list (MCP/GitHub/Local/Package) above the existing 5 category tabs
— still zero fake skill records anywhere; the tab bodies are unchanged
honest-unavailable panels from the Core Product Screens phase.

## 10. Connections / Security

Both remain `SettingsUnavailableSection` with richer `futureFields`:
Connections (service/account/auth method/credential status/permissions/
health/session/scope/capabilities), Security (Credentials/Sessions/
Permissions/Approvals/Secrets Audit as its own sub-list), Credentials (the
6 real scope levels named in the brief: GLOBAL/ORGANIZATION/CLIENT/
PROJECT/WORKITEM/SESSION). No fake connected service, no fake secret
storage, no raw secret ever rendered — because none of this stores or
reads real secrets at all yet.

## 11. External Session Future UX

The 6-state vocabulary (`STUDIO_CONTROL`/`USER_CONTROL`/
`SHARED_OBSERVATION`/`WAITING_FOR_USER`/`LOCKED`/`EXPIRED`) is documented
as `futureFields` on Settings/Browser rather than built as an interactive
control — no fake browser session, no bank login, architecture-visible
text only, per the brief's explicit instruction.

## 12. Customization Architecture

New provider stack, modeled exactly on the existing `DensityProvider`
pattern:

```
contracts/preferences.ts          (ThemeMode/WorkbenchTheme/WorkbenchBackground types)
        ↓
app/preferences-context.ts        (PersistedPreferences, storage key, read/validate)
        ↓
app/PreferencesProvider.tsx       (useState + localStorage effect)
        ↓
app/use-preferences.ts            (throwing hook)
        ↓
AppShell.tsx                      (data-theme / data-accent / data-reduced-motion / data-has-background)
```

Mounted in `App.tsx` above `DensityProvider`, so `usePreferences()` is
available everywhere `useDensity()` is. `background.imageDataUrl` is the
ONE field deliberately excluded from the persisted object (kept in a
separate `useState`, never touches localStorage) — a user-selected local
image, read via `FileReader` into a data URL, can be several MB as
base64; persisting that risked silently blowing past localStorage's
~5-10MB origin quota and breaking every other preference sharing it. This
is a disclosed scope choice: numeric background controls (opacity/blur/
dim/saturation) persist normally; the image itself is session-only.

## 13. Themes

`styles/tokens.css` — `:root` is "Graphite" (the unchanged default from
every prior phase). Four more themes are `[data-theme="…"]` attribute
overrides of the SAME token names, no second stylesheet: **Midnight**
(deeper blue-black), **Carbon** (neutral warm-gray, no blue tint),
**Light** (real light mode, all accent/state/role colors independently
re-tuned for AA contrast on white), **System** (follows
`prefers-color-scheme`, resolves to Light or the Graphite default).
Carbon/Slate/Black-as-3-separate-dark-variants from the brief's candidate
list were deliberately narrowed to Graphite+Midnight+Carbon — shipping 5
barely-differentiated dark palettes without real design iteration would
have been exactly the padding-for-count-not-quality this project's whole
ethos rejects; this is disclosed, not silent. State colors
(`--color-state-*`) and role colors (`--color-role-*`) are NEVER
overridden by theme or accent — a danger badge stays recognizably danger
in every theme, verified live in Light mode (§20).

## 14. Accent

`--color-accent-primary` is a new alias token (`:root` value = 
`var(--color-accent-cyan)`) — the ONE token every "this is the app's
active accent" usage now references. `[data-accent="violet"]` repoints it
to violet. A grep-driven, value-preserving replacement swept all 27 CSS
Modules that referenced `var(--color-accent-cyan)` directly (active tab
underlines, active nav item, focus rings, primary buttons, brand mark,
LayoutMenu, viewport toggle, etc.) onto `var(--color-accent-primary)` —
mechanical and safe (identical default rendering; only visually different
once accent=violet is chosen), not a component rewrite. Verified live:
switching to Violet accent correctly recolors active/focus chrome
app-wide while status/role colors stay untouched (§20).

## 15. Layouts

Reset/lock (unchanged from the Final App Shell phase) plus a new, real
**named saved layouts** feature (Part X): `dock-reducer.ts` gained one
small, additive action, `APPLY_LAYOUT_STATE` (applies a full
`DockLayoutState` snapshot verbatim, distinct from `APPLY_PRESET`'s
built-in-preset-by-id lookup — mirrors the same bounded-reducer-extension
pattern used for `MOVE_PANEL`'s "add new panel" fix in the Backend
Cutover phase). Settings/Interface's new "Сохранённые раскладки" section
lets a user name and save the CURRENT dock layout (`preferences.saveLayout`)
and re-apply or delete it later — saved layouts persist in
`ai-workbench:preferences-v1` (small JSON, safe to persist, unlike
background images). Density and Layout remain fully independent axes,
unchanged.

## 16. Host / Resource Plane

`domains/settings/resources/ResourcesSettingsSection.tsx` — the real
4-host-kind architecture (Local Mac/Remote Worker/GPU Host/Ephemeral
Sandbox, `contracts/host-resource.ts`'s `HostKind`) with every metric
(CPU/Unified Memory/Disk/Thermal) honestly `Недоступно`. Confirmed via a
targeted read-only grep of the main repo (`backend/src/api/*.py` for
`psutil`/cpu/memory/thermal/resource/host/metrics/system routes — zero
matches) that no backend resource-telemetry seam exists — not assumed,
checked. Apple Silicon terminology is "Unified Memory," never a false
RAM/VRAM split. Browser-exposed approximations
(`navigator.hardwareConcurrency`/`deviceMemory`) were deliberately NOT
used — real browser facts, but coarse/inconsistent enough that showing
them as host telemetry would misrepresent them. `app/layout/
ResourceSummaryIndicator.tsx` puts the honest TopBar summary in the
previously-empty `.contextZone`: "● LOCAL · метрики недоступны" — never a
fabricated percentage.

## 17. Visual Refinement Decisions

Scoped, not a rewrite (Part K: "do not perform a giant component rewrite
unless necessary"):

- **New shared primitives** reduce one-off CSS going forward:
  `FutureDomainShell`/`FutureDomainShell.module.css` (icon+title+Future
  badge+purpose+sections grid+activation-note — the ONE shape all 6 new
  domain pages share), `PipelineStepper` (the ONE stage-sequence visual,
  used 4 times: Opportunities, Orders, Finance, Skills, Technologies).
- **Sidebar**: group headers + Future tags is the single biggest visual
  change — makes the mature IA legible without looking broken.
- **Scrollbars/focus-visible**: already token-driven from earlier phases
  (`globals.css`) — confirmed still correct, no changes needed.
- **Accent propagation** (§14) is itself a design-system normalization:
  every "this is active/focused" visual now traces to one token instead
  of 27 independent hard-coded references.
- Not attempted: a full spacing/typography/table-density re-audit of
  every existing surface (Projects/Studio/Workspace/Chat/Agent Inspector
  etc.) — those were already normalized across the last 3 slices and
  showed no material inconsistency in this pass's review; re-litigating
  them without a specific defect would be exactly the unnecessary rewrite
  Part K warns against.

## 18. Backend Cutover Blocker Ledger

Carried forward from `GATE_I_BACKEND_CUTOVER_v1.md`, kept current here so
visual completion never hides integration gaps:

| Gap | Status | Why blocked | Seam needed | Pilot-critical? | Planned closure |
|---|---|---|---|---|---|
| Gate F ↔ Agent Runtime v2 correlation | BLOCKED | No confirmed `agent_run_id`/`execution_id` join between the two real systems | A join projection or confirmed shared id | Yes — needed for real provider/model/cost/reasoning on Agent Flow | Next backend-facing slice |
| Owner Inbox | BLOCKED | Real `item_type`/status vocabulary doesn't match the frontend's closed 3-value unions | Vocabulary confirmation or a mapping projection | Yes | Next backend-facing slice |
| Review | MISSING | No canonical Review model populated backend-side | New backend projection | No (Pilot can ship without it) | Future |
| Evidence | BLOCKED/DEFERRED | Canonical `Evidence`/`ReviewFinding` contracts unpopulated; real `AcceptanceEvidence` exists but untried | Adapter from `AcceptanceEvidence` → frontend `EvidenceView` | Yes — Tests/Diff staleness story depends on it | Next backend-facing slice |
| Risks | MISSING | No general canonical Risk model exists at all | New backend domain model | No | Future |
| Tests | BLOCKED | No persisted `TestRunView`-shaped projection — only ephemeral command-response objects | New backend historical-run projection | Yes | Future (real design work, not plumbing) |
| Diff | BLOCKED | No structured `FileChangeView` projection — only raw `git diff` | New backend seam | No | Future |
| Gate G mapping | AUDITED, NOT WIRED | Real, frozen, tested API exists (`/api/flight-recorder/timeline`) but has zero frontend consumer, including this prototype | None — pure frontend mapping work | Yes — Journal's core value | Next slice (low risk) |
| Gate H mapping | AUDITED, NOT WIRED | Real, substantial API exists but wiring Preview/Browser QA is a dedicated UI effort | None — frontend build-out | No (post-Pilot) | Future |
| Global Chat / Owner Intent | BLOCKED | Real endpoint is a structured, category-driven staged-change-request pipeline, not general chat | A real design pass distinguishing safe navigation from Owner Intent commands | Yes | Next backend-facing slice |
| Code / manual edit | BLOCKED | No filesystem/apply authority exists in the real backend | New backend workspace/file seam | No (Pilot can ship Code as unavailable) | Future |
| Terminal | BLOCKED | No terminal/PTY authority exists | New backend workspace authority | No | Future |
| Preview | BLOCKED | No running-app-target concept confirmed | New backend seam (target identity/URL) | No | Future |
| Legacy frontend cutover | NOT DECIDED | Full Phase 32 capability parity map not yet built | A dedicated audit of all 16 real legacy pages | Yes — two production frontends can't coexist indefinitely | Next slice (planning), before any code deletion |

No item above was silently solved by this slice's visual/administrative
work — none of Providers/Models/Connections/Security/Finance/Operations/
Company render a single real number, and none required a backend change.

## 19. Architecture Audit (Part AG)

- **Future modules create no domain truth**: `MODULE_REGISTRY`'s 6 FUTURE
  entries carry only `id/label/group/state/icon/route/note` — no data.
- **Finance/Connections/Resources shells contain no fake data**: grep-
  confirmed zero numeric literals presented as real values on any of
  these pages (`FinancePage.tsx`, `OperationsPage.tsx`,
  `ResourcesSettingsSection.tsx`) — every number shown is a pipeline
  stage label or a structural field name, never a currency/percentage/
  count.
- **Theme/layout state remains view state**: `ai-workbench:preferences-v1`
  inspected directly (§20) — theme/accent/reducedMotion/background
  numerics/editor/savedLayouts only, no domain data.
- **Runtime truth remains shared**: exactly one `useAgentRuntimesQuery()`
  consumer path, re-confirmed after this slice's `RuntimeTable` rewrite
  (§20 live check).
- **Provider/Model/Runtime/Role remain separate**: no field or component
  merges any two of these concepts.
- **MODULE_REGISTRY remains navigation source**: `GlobalSidebar`'s new
  `navModuleGroups()` still reads only from `MODULE_REGISTRY`, no
  hard-coded array reintroduced.
- **Chat cannot execute future authorities**: no `@finance`/`@operations`
  handling exists anywhere; `ChatSurface` gaining 6 new values only
  changes what context CHIP is shown, never what Chat can DO.
- **No direct mock imports / no new second-SoT**: grep-verified — the
  only new cross-cutting state (`preferences-context.ts`,
  `dock-reducer.ts`'s new action) are pure view-state, following the
  exact established DensityProvider/DockLayoutProvider pattern.
- **No fake availability counts**: nothing on any new page presents a
  count of opportunities/clients/orders/connections/hosts — the Projects
  summary tiles (the one place with real counts) are unchanged, real, and
  scoped to the one domain (Projects) that has real data.

No P0/P1 found. Two small P2/P3 fixed inline while touched: a stray
English word in `SettingsUnavailableSection.tsx`'s credentials description
("сегодня here нет" → "сегодня здесь нет"), and the initial cramped
runtime-card field grid (fixed to a clean two-column layout, §"20").

## 20. Verification Results

**Typecheck / Lint / Build** — clean throughout (final: 327 modules, 0
errors, 0 warnings).

**Visual — all 4 breakpoints**, checked on Finance (densest new page:
status block + pipeline + 11 section cards) and the full sidebar (longest
new label set): 1280×800 ✅ 1366×768 ✅ 1440×900 ✅ 1920×1080 ✅ — no
overflow, no clipped buttons, pipeline stepper wraps cleanly at the
narrowest width.

**Route rehearsal** — all required routes visited, console clean
throughout: Projects, Studio, Agents, Skills, Journal, Operations,
Opportunities, Clients, Orders, Finance, Technologies, Settings,
Settings/Providers, Settings/Models, Settings/Runtimes, Settings/Resources,
Settings/Connections, Settings/Security, Settings/Interface.

**Theme/Accent — live-verified, not just built**: switched to Light theme
live — full app re-rendered with correct light surfaces, readable text,
visible focus/active states, Chat panel and Settings both legible.
Switched to Violet accent live — active nav item, focus rings, and brand
mark recolored correctly while Future tags/status badges stayed
unchanged. Reset to Graphite/Cyan defaults afterward.

**Dock/density re-verification**: Control Room preset re-applied after
all this slice's changes — Chat+Assistant tab-grouped right and Tests
docked bottom (with real PASS/STALE data) both still render correctly
alongside the new sidebar/TopBar changes.

**`localStorage`** inspected directly: 4 keys total
(`ai-workbench.density`, `ai-workbench:dock-layout-v1`,
`ai-workbench:workspace-view-v1`, and the new
`ai-workbench:preferences-v1`) — the new key's raw value confirmed to
contain only `{theme, accent, reducedMotion, background: {opacity,blur,dim,saturation},
editor, savedLayouts}` — no `imageDataUrl`, no domain data.

**Real API regression** (Part re-verification, since API mode could still
be safely launched — same scratchpad venv + out-of-repo config override
from the Backend Cutover phase, zero main-repo writes): real backend
relaunched, frontend pointed at it via `VITE_WORKBENCH_DATASOURCE=api`.
`/projects` still shows the real "Test Calculator Project" with the same
honest coarse status derivation; `/agents/runtimes` still shows the real
Hermes (discovered, real version/path/health-check) and Goose
(misconfigured, real error) rows through the rewritten `RuntimeTable` —
confirming this slice's UI-only changes didn't disturb the real data
path. No silent fallback to mock at any point. Backend and API-mode
frontend both stopped cleanly afterward; frontend restarted in its normal
default mock mode (re-confirmed: 6 mock projects render).

---

**Boundary check:** all changes confined to `Дизайн ai-workbench/web/`.
Main repo (`git status`) shows 0 changes before and after this entire
slice — read extensively (one targeted grep for resource-metric routes)
and run once more for the regression check (via the same isolated
scratchpad venv + config override as the Backend Cutover phase), never
written to. No commit, no push, no merge, anywhere.

**NEXT RECOMMENDED BLOCK: Full UI Qualification + Architecture Audit.**
