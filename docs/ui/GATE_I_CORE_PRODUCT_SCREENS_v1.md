# Gate I — Core Product Screens (v1)

Builds the dense, long-lived primary product surfaces inside the AppShell/
DockManager/Global Chat foundation from [GATE_I_FINAL_APP_SHELL_DOCKING_CHAT_v1.md](GATE_I_FINAL_APP_SHELL_DOCKING_CHAT_v1.md):
Projects, Project Intake, Studio (integration only), Agents (Team/Roles/
Workers/Runtimes), Skills, Journal, Settings. The brief for this slice was
explicit that it is not license to build speculative backend functionality
— every screen below either shows real (if mock) current data, or an
honest "unavailable/future" state. Nothing invents a value the datasource
doesn't actually have.

## 1. Final Current Primary IA

```
СТУДИЯ
  Проекты        /projects, /projects/new(/review, /preflight)
  Studio         /studio?project=<id>
РЕСУРСЫ
  Агенты         /agents → /agents/team | /agents/roles | /agents/workers | /agents/runtimes
  Навыки         /skills  (5 in-page category tabs: Factory/Installed/Project/External/Quarantined)
КОНТРОЛЬ
  Журнал         /journal (4 in-page tabs: Activity/Service Journal/Flight Recorder/Diagnostics)
СИСТЕМА
  Настройки      /settings → /settings/:sectionId  (16 sections, 2 real: interface, runtimes)
```

Agents and Settings got real nested routes (not in-page tabs) because each
sub-surface is independently linkable and needs its own accurate `route`
in `ChatContextEnvelope`. Skills and Journal stayed in-page tabs — none of
their categories have enough real content to justify their own URL yet,
and the existing `Tabs` primitive (see §12) already covers this case
without route-table changes. `ChatSurface`/`SURFACE_BY_PATH_PREFIX`
(contracts/chat-context.ts, domains/app/use-chat-context.ts) were **not**
touched — prefix matching on `/agents`/`/settings` already resolves every
new sub-route to the correct coarse surface.

Future domains (Operations, Opportunities, Clients, Orders, Finance,
Technologies) remain `FUTURE` in `MODULE_REGISTRY` and are not exposed as
nav entries or routes — unchanged from the previous phase.

## 2. Projects UX

No redesign — the existing `ProjectsPage` (search/status filter/sort/
summary tiles/empty/error/no-results/skeleton, "+ Новый проект") already
satisfied Part A's requirements from before this slice. One additive
change: `StudioProjectView` gained an optional `projectType?: ProjectType`
field (`OWN_PRODUCT | CLIENT_PROJECT | INTERNAL_TOOL | MAINTENANCE |
RESEARCH | SELF_DEVELOPMENT`, [StudioProjectView.ts](../../src/view-models/StudioProjectView.ts))
so the type is structurally ready for future project types — every
current fixture lists `'projectType'` in `unavailableFields`, and it is
deliberately **not rendered** on `ProjectCard` (a permanently-"Недоступно"
line on every card would be exactly the clutter Part A warns against).
The moment a real adapter can populate it, the field is already there.

## 3. Intake UX

No changes — the existing 3-step flow (Intake → Brief Review → Preflight
→ Studio, `domains/projects/intake/*`) already matched Part B exactly:
`analyzeProjectIntake`/`runProjectPreflight` perform no canonical
mutation, missing requirements/unavailable analysis/preflight failures
render honestly, and the draft never becomes a portfolio project. Verified
live (§15): Global Chat stays present and correctly reports
`surface: 'projects'` with **no** fabricated project on `/projects/new` —
exactly the "current architecture safely permits it" case Part B asks
for, requiring no code change.

## 4. Studio Integration

No redesign — Project Pulse, Workspace (Preview/Код/Терминал/Тесты/Diff/
Ещё), Agent Flow, Flight Recorder, and Chat-via-DockManager are unchanged
from the Final App Shell phase. Verified live (§15) that Studio already
publishes `project` (via `useChatContext`'s own `?project=` + query
lookup), `workspaceSurface` (`Workspace.tsx`'s existing `publish()`
effect), and `selectedEntity`/`visibleInspector` (`AgentFlowBand.tsx`'s
existing `publish()` effect) — all pre-existing from the prior phase, none
needed touching. Empty-team state, Agent Inspector, and Flight Recorder's
honest-empty message were all re-verified working.

## 5. Agents Domain

`domains/agents/AgentsShell.tsx` — real sub-nav (`NavLink`, 4 routes) +
`Outlet`. New shared infrastructure: `WorkbenchDataSource.listAgentRoster()`
(`services/WorkbenchDataSource.ts`) — **not** a second truth source; the
mock implementation (`mocks/MockWorkbenchDataSource.ts`) simply combines
`PROJECT_FIXTURES` with the existing per-project `findProjectAgentFixtures()`
and tags each entry with `projectId`/`projectName`
(`view-models/AgentRosterEntryView.ts` extends `AgentActivityView`
unchanged). One query hook (`useAgentRosterQuery`), one selector file
(`agent-roster-selectors.ts`: `filterRoster`, `sortRosterByActivity`,
`countByRole`, `aggregateRuntimes`) backs all four sub-pages — Role !=
Runtime != Provider != Model stays true throughout.

- **Team** (`/agents/team`) — the real portfolio-wide roster: search +
  role filter + status filter, a dense table (role/status/project+
  WorkItem/runtime·provider·model/last activity), click-through to the
  **unchanged** `AgentInspectorContent` in a `Drawer` (no duplicated
  Inspector logic), a "Открыть в Studio →" link, loading/empty/no-results/
  error states.
- **Roles** (`/agents/roles`) — the 4 real roles this prototype models
  (`AGENT_ROLES`, newly exported from `agent-role.ts`), each showing its
  real name/color/current-worker-count (`countByRole`, derived from the
  same roster query). Responsibility/capability requirements/preferred
  runtime/permissions are shown per-role as an explicit "Недоступно" —
  no invented role copy.
- **Workers** (`/agents/workers`) — a deliberate, honest unavailable page
  per Part H: no persistent cross-project/cross-attempt identity exists
  in the current datasource, so no list is shown at all (grouping agents
  by role, for instance, would silently claim a persistent identity the
  data doesn't support).
- **Runtimes** (`/agents/runtimes`) — data-driven: rows are exactly the
  runtime strings observed on the current roster (Claude Code/Codex/
  Playwright today), never a hard-coded "installed runtimes" list.
  Version/availability/certification/capabilities/auth/providers-models/
  last-check are shown per-runtime as "Недоступно".

## 6. Skills Domain

`domains/skills/SkillsPage.tsx` — 5 category tabs (Factory/Installed/
Project/External/Quarantined) via the new shared `Tabs` primitive (§12).
Zero fixtures exist anywhere for skills (confirmed before implementation —
`contracts/future-projections.ts`'s `SkillView`/`SkillPermissionView`/
`SkillCompatibilityView` are type-only, unconsumed), so every category
renders the shared `UnavailableNotice` (§12) rather than a populated fake
list. The Discover → provenance → permission review → security scan →
sandbox test → certification → enable flow named in Part K is documented
in the empty-state copy as a future flow, never executed or faked.

## 7. Journal Domain

`domains/journal/JournalPage.tsx` — 4 tabs, deliberately never collapsed
into one table (Part M): Activity (owner-friendly normalized story),
Service Journal (technical chronological system activity), Flight
Recorder, Diagnostics (health/failure bundles) — each with its own
distinct honest-unavailable copy. Flight Recorder reuses the exact
columnar shell (`components/FlightRecorderTable.tsx`, extracted from
Studio's `FlightRecorderBand.tsx` in this slice) — the same honest-empty
projection in both places, not a duplicate. No event sourcing, no
authority: every tab is read-only projection/diagnostic UX with nothing
behind it yet.

## 8. Settings Domain

`domains/settings/SettingsShell.tsx` — one left-nav driven directly by the
pre-existing `SETTINGS_SECTIONS` contract (16 entries, previously
type-only), each linking to `/settings/:sectionId`
(`SettingsSectionRoute.tsx` — one dynamic route, not 16 hand-written
ones; an unknown section id redirects to `/settings/interface`). Non-real
sections carry a visible "Future" tag in the nav itself.

- **Interface** (`/settings/interface`, real) — Density and Layout
  controls read/write the exact same state as the TopBar's
  `DensitySwitcher`/`LayoutMenu` (`useDensity()`, `useDockLayout()`) — no
  second preference model. Motion states plainly that the app respects
  `prefers-reduced-motion` with no in-app override yet. Theme/accent/
  background/saved-layouts/workspace-profiles/editor-preferences are
  shown as one explicit unavailable block (`contracts/preferences.ts`
  already named these fields; none has a real implementation).
- **Runtimes** (`/settings/runtimes`, real) — renders the identical
  `RuntimeTable`/`aggregateRuntimes(roster)` as Agents/Runtimes (§5),
  framed as a read-only admin/config view ("конфигурация появится
  позже") — literally the same data, never a second runtime model (Part
  R's explicit requirement).
- **The other 14 sections** — one shared `SettingsUnavailableSection`
  component with a short, section-specific honest note (e.g. Providers:
  "Provider != Runtime... без фейкового сохранения API-ключей") instead
  of 14 near-identical bespoke pages or, worse, 14 toggles with no effect.

## 9. Current vs. Future Availability

| Surface | Availability | Backing |
|---|---|---|
| Projects, Intake, Studio | pilot (unchanged) | real `WorkbenchDataSource` methods |
| Agents/Team | pilot (new) | `listAgentRoster()` — real, aggregated |
| Agents/Roles | pilot (structure) / future (descriptive fields) | `countByRole()` real; responsibility/etc. unavailable |
| Agents/Workers | future (honest) | no persistent-identity concept in current data |
| Agents/Runtimes | pilot (structure) / future (descriptive fields) | `aggregateRuntimes()` real; cert/auth/etc. unavailable |
| Skills (all 5 categories) | future (honest) | zero fixtures, type-only contract |
| Journal (all 4 tabs) | future (honest) | zero fixtures; Flight Recorder shares Studio's real shell |
| Settings/Interface | pilot (new) | real `useDensity`/`useDockLayout` |
| Settings/Runtimes | pilot (admin view of real data) | same as Agents/Runtimes |
| Settings (other 14) | future (honest, per-section note) | none |

## 10. Chat Context per Surface (verified live, §15)

| Route | Surface chip | Project chip | Notes |
|---|---|---|---|
| `/projects` | Проекты | — | |
| `/projects/new` | Проекты | — | Chat present, honest empty state, no fabricated project |
| `/studio?project=sochi-hotel` | Studio | Sochi Hotel Website | unchanged from prior phase |
| `/agents/team` | Агенты | — | `selectedEntity` publishes on row click (same pattern as `AgentFlowBand`) |
| `/agents/roles`, `/workers`, `/runtimes` | Агенты | — | no selection model on these pages — no chip fabricated |
| `/skills` | Навыки | — | no selection possible (zero real skill instances) |
| `/journal` | Журнал | — | |
| `/settings/interface`, `/settings/runtimes`, any section | Настройки | — | |

## 11. OpenSurface Mappings

Unchanged from the prior phase — `AgentFlowBand` (Studio) remains the only
live *consumer* of `OpenSurfaceRequest{kind:'agent'}`. Agents/Team opens
its own rows' `AgentInspectorContent` directly via local state (the same
"click a card, open the Drawer" pattern `AgentFlowBand` already uses for
its own rows) rather than round-tripping through `OpenSurfaceRequest` —
there is currently no cross-surface caller that would target Team with an
open request, so wiring that consumption in now would be dead code. No
bespoke bridge fields were added anywhere in this slice (grep-verified,
§14).

## 12. Shared ViewModels / Components Introduced This Slice

- `view-models/AgentRosterEntryView.ts` — `AgentActivityView` + `projectId`/`projectName`.
- `components/ui/Tabs.tsx` — generic WAI-ARIA tablist (roving tabindex, arrow/Home/End), factored out of `WorkspaceTabs.tsx`'s existing pattern; used by Skills and Journal.
- `components/ui/UnavailableNotice.tsx` — the shared "honest unavailable" panel used by Workers, Skills' 5 tabs, Journal's 3 non-Flight-Recorder tabs, and 14 Settings sections.
- `components/FlightRecorderTable.tsx` — the columnar Flight Recorder shell, shared by Studio's `FlightRecorderBand` and Journal's Flight Recorder tab.
- `domains/agents/agent-roster-selectors.ts` — `filterRoster`, `sortRosterByActivity`, `countByRole`, `aggregateRuntimes`.
- `domains/agents/runtimes/RuntimeTable.tsx` — shared by Agents/Runtimes and Settings/Runtimes (Part R).
- `agent-role.ts` gained `AGENT_ROLES` (exported list, previously private to the module).

## 13. Deferred Backend Capabilities

Everything listed as "future" in §9 remains exactly that — no
`ApiWorkbenchDataSource` cutover was started, no new backend contract was
implied beyond `listAgentRoster` (which is explicitly documented as an
aggregation of existing per-project data, not a new backend concept). A
real Worker identity system, a Skills capability registry, a Gate G
Service Journal/StudioEvent projection, and real Settings read/write
authority are all still fully open designs for later slices.

## 14. Architecture Audit (Part AB)

Grep-audited every listed anti-pattern against this slice's new code:

- **Component → mock imports**: none outside `mocks/`/`services/` (verified).
- **Hard-coded fake data in product components**: none — Roles/Runtimes/Team all derive from the one real `listAgentRoster()` call.
- **localStorage domain truth**: only the two pre-existing keys (density, dock-layout) touched anywhere; no new key introduced.
- **Duplicate Runtime/Provider/Model state**: `RuntimeTable/aggregateRuntimes` has exactly 2 render sites, both fed by the same `useAgentRosterQuery()` (§14 grep, single `queryKey`).
- **Duplicate Agent state models**: Team/Roles/Runtimes all read the same roster query; no second agent list.
- **Frontend-derived canonical status**: none introduced — `AgentActivityStatus`/`ProjectStatus` presentation mapping is unchanged, reused as-is.
- **Dead buttons / fake future controls**: grep found none (no `disabled`, no no-op `onClick`) in any new domain.
- **Unknown-as-zero**: `unavailableFields` convention followed throughout; `projectType` added the same way, never defaulted.
- **Chat right-dock assumptions**: none introduced by this slice (DockManager/Chat migration predates it, unchanged).
- **OpenSurfaceRequest bypass**: none — no new bespoke open-fields (§11).
- **Route display text used as entity authority**: `use-chat-context.ts` was not touched; new sub-routes rely on the existing prefix-match, never string-parsed for meaning.
- **Settings controls without real authority**: Interface's Density/Layout controls have real authority (the actual shared state); everything else is an explicit unavailable note, never a live-looking but inert control.
- **Journal becoming an authority**: confirmed read-only projection language throughout; no event sourcing, no write path.
- **Module Registry bypass in navigation**: `GlobalSidebar` is untouched and still fully registry-driven; the new `AgentsShell`/`SettingsShell` `NavLink` sub-navs are in-module tab-level navigation, not a second top-level nav — Module Registry governs top-level visibility only, which this slice doesn't touch.

One incidental fix made while wiring Team's "Открыть в Studio" link:
caught and corrected a `window.location.href` hard-navigation before it
shipped (replaced with a real `react-router` `Link`) — never committed to
the tree in its broken form, so not listed as a defect found post-hoc.

No P0/P1 requiring backend/domain redesign was found. No part of this
block was stopped short.

## 15. Verification Results

**Typecheck / Lint / Build** — clean throughout (final state: 285 modules, 0 errors, 0 warnings).

**Visual — all 4 required breakpoints**, checked on Settings (longest new
page) and Agents/Team (widest table): 1920×1080, 1440×900, 1366×768,
1280×800 all show zero horizontal overflow and no overlap. One real fix
was required for this: `AppShell.module.css`'s `.centerSurface` had no
`overflow-y` rule at all (a pre-existing gap — the 6 old routes' content
never got tall enough to expose it) — added `overflow-y: auto;
overflow-x: hidden`, verified scrolling now works correctly on the new,
genuinely long Settings/Team pages without double-scrolling Studio's own
internally-scrolling zones.

**Route rehearsal** — all 11 required routes visited and confirmed
working with console clean throughout: Projects, Project Intake, Studio,
Agents/Team, Agents/Roles, Agents/Workers, Agents/Runtimes, Skills,
Journal, Settings, Settings/Interface, Settings/Runtimes.

**Per-screen checks**:
- Global Chat present and context-correct on every route (§10).
- Dock mechanics re-verified unaffected by new routes (Chat still docks/collapses/moves correctly on top of the new pages — no new zone assumptions introduced).
- Density switch (via Settings/Interface's own real control) confirmed to change the live shared `data-density` state without touching page-local state (Team's filters, Skills' active tab, etc. all survive).
- Agent Inspector Drawer opens correctly from Team (verified full field content, role/status/execution/attempt/cost/last-activity all rendering, "Открыть в Studio →" link correct).
- Empty-team Studio state re-verified honest ("Команда ещё не сформирована").
- Tab keyboard/ARIA semantics reused unchanged from `WorkspaceTabs`'s established pattern (`role=tablist/tab`, roving tabindex) via the new shared `Tabs` primitive.
- Reduced-motion guard present on the one new CSS animation (Team's skeleton shimmer).

**localStorage** — unchanged keys only (`ai-workbench.density`,
`ai-workbench:dock-layout-v1`); no new key, no domain data added to
either.

---

**Boundary check:** all changes confined to `Дизайн ai-workbench/web/`.
Main repo and the Gate F worktree both show 0 changes throughout. No
commit, no push.

**NEXT RECOMMENDED BLOCK: Workspace Infrastructure.**
