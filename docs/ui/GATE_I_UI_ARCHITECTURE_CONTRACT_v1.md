# Gate I — UI Architecture Contract Block (v1)

**Scope:** `Дизайн ai-workbench/web/**` only (sandbox prototype). Canonical
backend, Kernel, Gate F/G/H, main repo, and Gate worktrees untouched.
**Status:** Implementation complete — review required.
**Relationship to prior work:** builds directly on
[GATE_I_STUDIO_SHELL_FOUNDATION_v1.md](./GATE_I_STUDIO_SHELL_FOUNDATION_v1.md)
(I-2/I-3). This document is I-4 Component Contracts + I-5 UI Projection
Contracts + the five additional contract areas the brief bundled with
them (Chat Context, Docking, Density, Future Domain Map, Settings/Host/
Customization, Navigation).

This block is primarily architecture documentation. The runtime code
changes are small and listed exhaustively in §13 — everything else here
is a typed contract with, deliberately, no new domain data behind it.

---

## 1. Component Contract Catalog

Machine-readable source: [`src/contracts/surface-catalog.ts`](../../src/contracts/surface-catalog.ts)
— 46 surfaces, `tsc`-checked, one `SurfaceContract` object per surface
with every field the brief asked for (purpose, canonical owner,
projection, allowed commands, forbidden responsibilities, loading/empty/
unavailable/error state, sensitive-data behavior, Pilot/Future
availability, dockable, hideable, critical-attention-survives-hiding).
This section is a condensed index; the TS file is authoritative.

### Global Shell

| Surface | Purpose | Availability | Dockable | Survives hiding |
|---|---|---|---|---|
| GlobalSidebar | Primary navigation | pilot | no | yes (compacts, never disappears) |
| GlobalTopBar | Project context, density, owner-attention | pilot | no | yes |
| DockManager | Own dock layout | future (contract + one static instance only) | — | — |
| WorkspaceHost | Generic tab-hosting shell | pilot | yes | no |
| GlobalChat | Context-scoped conversation | pilot (as ChatRail) | yes | no |
| OwnerAttentionIndicator | Mandatory blocking-decision signal | pilot | no | **yes — this is the mechanism** |
| CommandPalette | Cross-surface command entry | future (nothing built) | — | — |

### Project / Studio

| Surface | Purpose | Availability | Dockable | Survives hiding |
|---|---|---|---|---|
| ProjectPulse | Operational snapshot | pilot | no | no (TopBar's indicator substitutes) |
| ActiveWork | 3–5 derived active WorkItems | pilot (inline in Pulse) | no | no |
| Workspace | Studio's WorkspaceHost instance | pilot | no | no |
| AgentFlow | Full-width team band | pilot | no (band, not a dock panel) | no |
| AgentInspector | Full per-agent detail | pilot | no (Drawer) | no |
| OwnerInbox | Owner decisions | pilot-built, FUTURE-mounted | yes | yes (in intent) |
| ReviewQueue | Review decisions, evidence-gated | pilot-built, FUTURE-mounted | yes | no |
| Evidence | Proof, status×freshness | pilot-built, FUTURE-mounted | yes | no |
| Risks | Actionable risks | pilot-built, FUTURE-mounted | yes | no |
| ProjectEconomics | Cost rollup | future (type only) | — | — |
| Activity | Alias for Flight Recorder | — | — | — |
| FlightRecorder | Columnar event log | pilot shell / future data | no (band) | no |

### Workspace Surfaces

Preview, Код, Терминал — neutral placeholders, future. **Тесты, Diff —
real (UI-10), pilot**, dockable as `DockablePanelId`s but currently
render inside Workspace's own tab set rather than as separate dock
panels (a deliberate, documented choice — see `dock-panel-registry.tsx`).
Архитектура, Документация, Артефакты — neutral placeholders, future.

### Resource Domains

Агенты (top-level page) and Навыки (top-level page) — routes exist and
are nav-visible (`AVAILABLE` in the module registry), content is future.
Roles, Workers, Runtimes — no route exists at all yet, not even a
placeholder.

### System

Providers, Models, Resources/Hosts, Connections, Credentials, Approvals —
all future, no route. Interface settings — future, except density
(pilot, real, via `DensityProvider`).

### Future Domains

Operations, Browser Operator, Opportunities, Clients, Orders, Finance,
Technologies — all `state: 'FUTURE'` in the module registry, all
`availability: 'future'` here. None have routes, fixtures, or mock data.

---

## 2. Projection Contract Catalog

Per the brief's explicit instruction, real ViewModels named in Part B
that already exist are **not redefined** — pointers only:

| Named in Part B | Real type | File |
|---|---|---|
| ProjectPulseView | `StudioProjectView` | `view-models/StudioProjectView.ts` |
| ActiveWorkView | `WorkItemRef[]` via `activeWorkItems()` | `domains/studio/project-pulse-selectors.ts` |
| AgentFlowView | `AgentActivityView[]` | `view-models/AgentActivityView.ts` |
| OwnerInboxView | `OwnerInboxItemView[]` | `view-models/OwnerInboxItem.ts` |
| ReviewQueueView | `ReviewItemView[]` | `view-models/ReviewItem.ts` |
| EvidenceSummaryView | `EvidenceView[]` + `countByGroup()` | `view-models/EvidenceView.ts`, `domains/studio/review/review-selectors.ts` |
| RiskSummaryView | `RiskView[]` + `countBySeverity()` | `view-models/RiskView.ts`, `domains/studio/risks/risk-selectors.ts` |
| ActivityTimelineView / FlightRecorderView | `FlightRecorderEntryView` (new — real shell, no data yet) | `view-models/FlightRecorderEntry.ts` |

Genuinely new, with no existing counterpart:

- **`ProjectEconomicsView`** — `src/contracts/future-projections.ts`. No screen needs a fixture (Part B's carve-out doesn't apply — nothing currently renders a cost rollup even in an unavailable state).

Future-only seam types, all in `src/contracts/future-projections.ts`,
none backed by a fixture or a `WorkbenchDataSource` method:
`ConnectionView`, `ExternalSessionView`, `ExternalActionView`,
`OwnerActionView`, `FinanceOverviewView`, `FinancialIntentView`,
`TransactionView`, `ReserveView`, `TechnologyCandidateView`,
`TechnologyEvaluationView`, `SkillView`, `SkillPermissionView`,
`SkillCompatibilityView`, `SkillEvaluationView`. `HostView` lives
separately in `src/contracts/host-resource.ts` (Part H, see §9).

Every optional field across all of these follows the one rule this whole
codebase already enforces: unknown stays `undefined`/absent, never
coerced to `0`/`false`/a ready state.

---

## 3. Global Chat Context Contract

`src/contracts/chat-context.ts` defines `ChatContextEnvelope` (surface,
route, selectedEntity, project, client, workItem, activeFilters,
visibleInspector, workspaceSurface, sensitivity, explicitScope — all
optional except `surface`) and the intent pipeline shape:

```
user message + ChatContextEnvelope
        ↓
   ChatIntent
        ↓
ANSWER | QUERY | NAVIGATE | COMMAND
        ↓
Policy / Authority
        ↓
     Result
```

`ChatIntentAction` is a closed discriminated union for the four action
kinds. The frontend may only ever execute `navigate` itself (reusing
`OpenSurfaceRequest`, §11) — `answer`/`query` are read-only against
existing projections (exactly how Workbench Assistant, UI-7, already
answers questions — any future Chat intent layer should follow its
`assistant-answer-builder.ts` pattern: deterministic, no chain-of-thought,
honest "insufficient data" fallback). `command` explicitly requires
`requiresAuthority: true` and has zero execution path in this frontend —
canonical mutations stay backend-only.

**Not implemented in this block, deliberately:** no component constructs
or consumes a real `ChatContextEnvelope` yet. `StudioChatPanel` still
takes a plain `projectId` prop. Wiring the envelope through is I-4/I-5
work gated on a second (non-Studio) chat placement actually needing it —
see §14.

---

## 4. Docking Contract

`src/contracts/dock.ts` defines `DockZoneId` (left/center/right/bottom),
`DockablePanelId` (chat/assistant/owner-inbox/review-queue/evidence/
risks/terminal/tests/diff), `PanelDockState`, `DockZoneState`,
`DockLayoutState` (id, label, zones, maximizedPanelId, locked).

**The one real instance:** `DEFAULT_DOCK_LAYOUT` — `right.panels =
[{panelId:'chat', order:0}]`, everything else empty. **The real, small
refactor this contract required:** `StudioShell.tsx` no longer renders
`<ChatRail projectId={...} />` directly. It renders
`DEFAULT_DOCK_LAYOUT.zones.right.panels` through
`DOCKABLE_PANEL_REGISTRY` (`dock-panel-registry.tsx`, which today
registers exactly one renderer: `chat`). Visually nothing changed
(verified — screenshots before/after are pixel-identical); what changed
is that "Chat is on the right" is now one line of data, not a JSX fact.

**Deliberately not done in this block:** a drag/drop engine, moving
`ChatRail`'s own width/collapsed `useState` into `DockLayoutState`, or
making the CSS Grid's `right` column position itself data-driven (it's
still a fixed `grid-template-areas` column in
`StudioShell.module.css` — only WHICH PANEL renders there is now data,
not WHERE that zone sits on screen). Both are named explicitly as
migration steps in `dock.ts`'s own comments, not silently deferred.

---

## 5. Density Contract

Unchanged from the Studio Shell Foundation pass — still one component
tree, three CSS-driven modes (`data-density` attribute), verified again
in this block's browser check (§15) that state survives every switch:
Chat width/collapsed, Workspace's active tab, and (new since Foundation)
the dock-registry-rendered right zone all persist because nothing
unmounts on a density change.

---

## 6. Future Domain Map

Formalized as data, not as five more sidebar buttons: see
`src/contracts/module-registry.ts`. Target mature IA (STUDIO/RESOURCES/
CONTROL/COMPANY/SYSTEM) exists as `MODULE_REGISTRY` entries; every
COMPANY/SYSTEM-future entry has `state: 'FUTURE'` and `visibleNavModules()`
filters it out — **zero dead sidebar entries**, verified by screenshot
(GlobalSidebar shows exactly the same 6 items it always did).

---

## 7. Module / Capability Registry Contract

`ModuleCapabilityState = ACTIVE | AVAILABLE | SETUP_REQUIRED |
DISABLED_BY_POLICY | NOT_INSTALLED | FUTURE`. `MODULE_REGISTRY` is the
one real, current-state instance (12 entries — see §1's tables for the
per-module breakdown). `GlobalSidebar.tsx` is the one real consumer
(refactored in this block, §13). The long-term chain (`backend
capability → module registry projection → navigation visibility`) is
proven end-to-end for the "registry → navigation" half; the "backend
capability → registry" half has no backend to project from yet, so
`MODULE_REGISTRY` stays hand-authored, exactly like every mock fixture
in this codebase.

---

## 8. Settings / Administration Contract

`src/contracts/settings-domains.ts` — `SETTINGS_SECTIONS` (16 sections:
General, Execution, Providers, Models, Runtimes, Resources, Browser,
Skills, Connections, Security, Credentials, Approvals, Finance Policy,
Company Policy, Interface, Advanced) and `SETTINGS_FLOW_STAGES` (the
closed 7-stage onboarding sequence: discover → configure → authenticate
→ capability-probe → permission-review → certification → enable).
`SettingsPage` itself is untouched — still `RoutePlaceholder`. Contract
only, per the brief.

---

## 9. Host / Resource Contract

`src/contracts/host-resource.ts` — `HostKind` (local-mac/remote-worker/
gpu-host/ephemeral-sandbox), `ResourceMetric` (status: known|unknown +
optional value/unit — so "unknown" can never be misread as a real 0),
`HostView`. No metrics are fabricated anywhere; no component reads real
system data. Contract only.

---

## 10. Customization Contract

`src/contracts/preferences.ts` — `WorkbenchPreferences` (theme,
background, density, reducedMotion, activeLayoutId, savedLayouts,
workspaceProfiles, editor). **Density is the one field with a real
implementation** (`DensityProvider`, `localStorage`-backed) — everything
else is contract-only. Explicitly documented as VIEW preferences, never
canonical truth — same boundary `dock.ts` draws for layout state.

---

## 11. Navigation / Open-Surface Contract

`src/contracts/open-surface.ts` — `OpenSurfaceRequest{kind, id}`,
`OpenSurfaceKind = agent | owner-inbox | work-item | evidence | risk |
review | browser-finding`. Replaces UI-7/UI-8's two bespoke bridge fields
(`openAgentId`, `openInboxItemId`) with one generic seam — see §13 for
the refactor. **This directly answers Part J**: "no component should
require knowledge that Owner Inbox lives in a particular right rail" —
`AssistantAnswerCard`, `RisksSection`, and any future caller emit
`{kind:'owner-inbox', id}` without knowing (or needing to know) that
Owner Inbox is currently unmounted. `AgentFlowBand` is the one live
consumer today (`kind:'agent'`), proving the seam actually works, not
just typechecks.

The old "Открыть решение" Chat button is **not restored** — Owner Inbox
still has no mounted target, so a visible button would still be dead.
The moment it (or any `OpenSurfaceKind` target) remounts, wiring a button
is one `requestOpenSurface({kind, id})` call, no bridge changes needed.

---

## 12. Gate G / Gate H Mapping Boundaries

**Strict, per Part K:**

- No Gate G event DTO is invented anywhere in this codebase.
  `FlightRecorderEntryView` (view-models/FlightRecorderEntry.ts) is
  frontend PRESENTATION shape only — its own header states explicitly
  that it must never be read backwards into backend design. The real
  mapping, whenever Gate G exists: `real Gate G projection → frontend
  mapping adapter → FlightRecorderEntryView`. No adapter exists; none is
  implied to exist.
- No Gate H browser/visual authority is invented. `Preview` stays a
  `RoutePlaceholder`. `ExternalSessionView`/`ExternalActionView`
  (future-projections.ts) are typed but unimplemented — the real mapping
  is `real Gate H projection → frontend mapping adapter → Preview / QA /
  Evidence ViewModels`.
- `AgentActivityView.workLog` (Gate I Studio Shell Foundation) is
  explicitly re-flagged here as prototype presentation data only — it
  must not be read as a proposal for a real Gate F/G work-log API shape.

---

## 13. Current Implementation Compatibility Notes

Every runtime code change this block made, in full:

| File | Change |
|---|---|
| `contracts/open-surface.ts` | **New.** `OpenSurfaceRequest` type. |
| `domains/studio/studio-panel-bridge-context.ts` | Replaced `openInboxItemId`/`requestOpenInboxItem`/`consumeOpenInboxItem` + `openAgentId`/`requestOpenAgent`/`consumeOpenAgent` with `openSurfaceRequest`/`requestOpenSurface`/`consumeOpenSurface`. |
| `domains/studio/StudioPanelBridgeProvider.tsx` | Same shape update. |
| `domains/studio/assistant/AssistantAnswerCard.tsx` | Updated to the generic API (still FUTURE-unmounted, kept internally consistent so it still typechecks and is ready to remount). |
| `domains/studio/agents/AgentFlowSection.tsx` | Same (FUTURE-unmounted, old narrow-rail variant). |
| `domains/studio/owner-inbox/OwnerInboxSection.tsx` | Same (FUTURE-unmounted). |
| `domains/studio/risks/RisksSection.tsx` | Same (FUTURE-unmounted). |
| `domains/studio/agents/AgentFlowBand.tsx` | **Added** a live `openSurfaceRequest` consumer (`kind:'agent'`) alongside its existing local click-to-open — the one real, mounted proof the contract works. |
| `contracts/dock.ts` | **New.** `DockLayoutState` contract + `DEFAULT_DOCK_LAYOUT`. |
| `domains/studio/dock-panel-registry.tsx` | **New.** `DOCKABLE_PANEL_REGISTRY` (registers `chat` only). |
| `domains/studio/StudioShell.tsx` | Right zone now rendered via the dock registry instead of a hard-coded `<ChatRail>`. No visual change (verified). |
| `contracts/module-registry.ts` | **New.** `MODULE_REGISTRY` + `visibleNavModules()`. |
| `app/layout/GlobalSidebar.tsx` | Nav items now derived from `visibleNavModules()` instead of a hard-coded array. No visual change (verified — same 6 items, same order). |
| `contracts/{chat-context,settings-domains,host-resource,preferences,future-projections,surface-catalog}.ts` | **New.** Pure contract types + (for module-registry/surface-catalog) real current-state data arrays. Zero runtime consumers besides what's listed above — by design. |
| `view-models/FlightRecorderEntry.ts` | **New.** `FlightRecorderEntryView` type — no consumer, `FlightRecorderBand` still takes no data prop. |

No other file changed. No mock fixture was added or modified. No
`WorkbenchDataSource` method was added, removed, or changed.

---

## 14. Known Deferred Work

- **ChatContextEnvelope has no producer or consumer yet** — `StudioChatPanel` still takes a plain `projectId`. Wiring it through is only worth doing once a second chat placement exists to prove the seam generalizes (mirrors this block's own discipline: prove with one real consumer, don't wire speculatively).
- **Dock zones are not yet resizable/movable by the user** — `DockManager` is a contract + one static layout, not a component. `ChatRail`'s width/collapsed state is still local, not lifted into `DockLayoutState` — the migration path is documented in `dock.ts` but not executed.
- **Agent Flow and Flight Recorder are full-width bands, not dock panels** — `DockablePanelId` doesn't yet model "spans the full shell width below the top row" as a zone; they're positioned by fixed CSS grid rows, same as the Studio Shell Foundation pass left them. Not a regression — a named, disclosed gap.
- **The right zone's screen position is still fixed** — the dock registry decides WHICH panel renders there; `StudioShell.module.css`'s grid still decides WHERE "there" is. A real DockManager changes the second half too.
- **`MODULE_REGISTRY` has no backend capability source** — hand-authored, matching every other fixture in this codebase, not yet fed by a real signal.
- **Settings/Host/Customization/Finance/Skills contracts have zero UI** — by design, per the brief (contract-only unless a current screen needs a fixture; none do).

None of the above is a P0/P1 — each is a disclosed, intentionally-scoped
stopping point, not a hidden gap. See §16 for the audit that confirmed
this.

---

## 15. Verification Results

```
tsc -b        → 0 errors (228 modules)
vite build    → 0 errors
oxlint        → 0 errors, 0 warnings
```

Browser-checked at 1280×800, 1366×768, 1440×900, 1920×1080: no
horizontal overflow beyond the pre-existing, viewport-independent ~2px
shell artifact (documented in the Studio Shell Foundation report,
reconfirmed unchanged at every width here); Send button stays fully
on-screen at 1440 (the earlier composer fix holds); Chat's right-side
placement, collapse (→44px strip, tested including inside Focus
density), and wide-mode toggle all still work; density state (Chat
width/collapsed) survives every Focus⇄Studio⇄Control switch — verified
live, including a case where the first screenshot after a density
switch appeared stale (a repeat known Browser-pane screenshot-timing
quirk, not a real bug — confirmed via `getComputedStyle` showing the
correct `display: none` before the visual re-check); mandatory owner
attention survives Focus (TopBar indicator visible and functional with
Pulse/AgentFlow/FlightRecorder all hidden); Agent Inspector opens
correctly after the bridge refactor; office-servicedesk (empty team, no
Active Work section, empty Chat, empty Agent Flow, honest Flight
Recorder message) unchanged and console-clean on a fresh tab; keyboard
resize (arrow keys on the Chat resize handle, focus-tested) still
functions, per the Studio Shell Foundation pass's own verification (not
re-tested keystroke-by-keystroke in this block since no code touched
that path — screen-reader behavior specifically was not tested in either
block and is not claimed here).

## 16. Architecture Safety Audit (Part L)

| Check | Result |
|---|---|
| Component → mock imports | Clean — only `services/currentDataSource.ts` (the one allowed composition root) imports `mocks/*`. |
| Domain truth in localStorage | Clean — only `density` (a view preference) is persisted; verified via full-repo grep. |
| Speculative future semantics | Clean — no new fixture exists for any future domain; `git status` confirms the only `mocks/` change this whole session is the pre-existing `workLog` enrichment from the prior block. |
| Duplicate status derivations | Clean — no new file re-implements `pendingBlockingCount`/`countByGroup`/etc.; the one `status === 'pending'` match outside `owner-inbox-selectors.ts` is a pre-existing render condition, not a count. |
| Hidden hard-coded right-rail assumptions | The JSX-level assumption is fixed (§4). The CSS grid-position assumption is NOT fixed and is explicitly disclosed, not hidden (§14). |
| Stale deleted-component imports | Clean — `ControlRail`/`TimelineShell` appear only in comments referencing their historical names, no import statements. |
| Dead controls | Clean — no empty/no-op `onClick` handlers found; the one previously-dead button (Chat's "Открыть решение") stays removed, not reintroduced. |
| View-state/domain-state mixing | Clean — `dock.ts` and `preferences.ts` both explicitly document the boundary; no domain data was added to either. |
| Role/Runtime/Provider/Model collapse | Clean — unchanged from prior blocks; `AgentFlowBand`/`AgentInspector` still render all four as separate fields. |
| Fake counts/progress | Clean — no new percentage or padded count introduced. |
| Unknown treated as zero | Clean — every new optional field (ProjectEconomicsView, HostView's ResourceMetric, FlightRecorderEntryView) follows the existing `unavailableFields` / `status: 'known'\|'unknown'` pattern. |

No P0/P1 found. No broad rewrite performed or required.
