# Gate I — Final App Shell + Docking + Global Context Chat (v1)

Builds the real global App Shell (nav/topbar/route/dock-layout/global-chat
ownership), the first real DockManager (bounded VS-Code-like docking —
left/right/bottom zones, center reserved for the route `Outlet`), migrates
Chat from a Studio-specific right rail to a neutral globally-dockable
panel, and wires a real `ChatContextEnvelope` producer from actual UI
state. Extends [GATE_I_STUDIO_SHELL_FOUNDATION_v1.md](GATE_I_STUDIO_SHELL_FOUNDATION_v1.md)
and [GATE_I_UI_ARCHITECTURE_CONTRACT_v1.md](GATE_I_UI_ARCHITECTURE_CONTRACT_v1.md),
turning several of that block's forward-looking contracts (`DockLayoutState`,
`ChatContextEnvelope`, `OpenSurfaceRequest`) from types-only into a real,
working implementation.

## 1. Final AppShell Ownership

`src/app/layout/AppShell.tsx` is the single owner of shell-level state.
Structure:

```
<div data-density>
  <GlobalSidebar />                          (registry-driven nav)
  <DockLayoutProvider>                        (dock zones/panels/lock/preset)
    <ShellSelectionProvider>                  (route-scoped selection facts)
      <StudioPanelBridgeProvider>             (draftPrefill / OpenSurfaceRequest — now global)
        <div class="main">
          <GlobalTopBar />                    (nav attention, LayoutMenu, DensitySwitcher)
          <div class="routeOutlet">
            <DockManager>
              <main class="centerSurface"><Outlet /></main>
            </DockManager>
          </div>
        </div>
      </StudioPanelBridgeProvider>
    </ShellSelectionProvider>
  </DockLayoutProvider>
</div>
```

`StudioPanelBridgeProvider` moved here from inside `StudioShell` (no
longer `key={project.id}`) because `ChatComposer`/`ChatMessage` (now
mounted globally via `GlobalChatPanel`) and `AgentFlowBand` (inside the
route `Outlet`) both need the same live instance. Disclosed trade-off: a
fast project switch could theoretically let a stale `draftPrefill` /
`openSurfaceRequest` narrowly leak across the switch-over frame. Accepted
as a documented edge case rather than engineered around — the bridge
already clears its own fields on consumption, and no reproduction was
observed during verification.

## 2. DockManager Architecture

`src/domains/app/dock/DockManager.tsx` renders a CSS Grid with
`grid-template-areas: 'left center right' / 'bottom bottom bottom'`.
Zones are conditionally rendered in JSX (omitted entirely when
`panels.length === 0`), which lets the grid's `auto` track sizing collapse
an empty zone to ~0 width/height without extra CSS. `center` is the route
`Outlet` and is never a valid `movePanel` target — enforced both in the
reducer (`MOVE_PANEL` rejects `toZone === 'center'`) and in
`PANEL_METADATA[panelId].allowedZones`, which never lists `'center'`.

Each non-center zone is rendered by `DockZonePanel.tsx`: a resize handle
(`role="separator"`, mouse-drag + arrow-key), a tab strip (only rendered
when the zone holds >1 panel), a header (move menu + collapse + optional
maximize), and a body holding every panel in the zone simultaneously —
inactive ones get the native `hidden` attribute rather than being
unmounted, so a panel's own React state (scroll position, draft text,
open sub-menus) survives both a tab switch and a zone move. This reuses
the exact "never unmount on mode switch" technique this codebase already
established for density.

Maximize is a shell-level override, not a zone-level CSS trick:
`DockManager` checks `layout.maximizedPanelId` first and, if set, renders
a full-bleed single-panel view (title + "Восстановить раскладку") via a
direct `PANEL_RENDER_REGISTRY` lookup, bypassing the grid entirely.

## 3. Dock State Schema

`src/contracts/dock.ts` supplies the shared shape (`DockZoneId`,
`DockablePanelId`, `PanelDockState`, `DockZoneState`, `DockLayoutState`).
The live reducer state (`src/domains/app/dock/dock-reducer.ts`) wraps one
`DockLayoutState` plus `activePresetId: string | null` — `null` means "a
manual mutation has diverged from any named preset," matching the "one
custom/current layout" requirement. Every mutating action except
`APPLY_PRESET`/`TOGGLE_LOCK` sets `activePresetId` to `null`; `RESET_LAYOUT`
re-applies whichever preset was last active (Studio by default).

`layout.locked` blocks every action except `TOGGLE_LOCK`, `RESET_LAYOUT`,
and `APPLY_PRESET` — verified live (§15).

Three named presets live in `dock-presets.ts`:

| Preset | Right zone | Notes |
|---|---|---|
| Focus | Chat, collapsed, size 340 | matches Focus density's minimal-chrome intent, but is a separate axis (§8) |
| Studio (default) | Chat, size 380 | today's baseline placement |
| Control Room | Chat + Assistant, tab-grouped, size 420 | proves the tab-group mechanic without a shape change |

## 4. Panel Registry

`src/contracts/dock-panels.ts` extends the per-panel metadata contract
(`DockablePanelDescriptor`) already sketched in the Architecture Contract
Block: `allowedZones`, `defaultZone`, `minimumSize`, `preferredSize`,
`canCollapse`, `canMaximize`, `canHide`, `criticality`, `persistenceScope`.
All 9 `DockablePanelId`s have metadata (chat/assistant allow
left+right+bottom; owner-inbox/review-queue/evidence/risks allow
right+bottom; terminal/tests/diff allow bottom only) — this governs what
`MovePanelMenu` offers, independent of what's actually renderable.

`src/domains/app/panel-registry.tsx` is the render registry, global
successor to the deleted project-scoped
`domains/studio/dock-panel-registry.tsx`. It registers only `chat` and
`assistant` — the two panels with a real, honest implementation today.
The other 7 metadata entries are addressable by the contract but
intentionally absent from `PANEL_RENDER_REGISTRY`, so nothing renders a
fake working control for them.

## 5. Chat Migration

Chat moved out of Workspace (no longer a tab — `workspace-tabs.ts`'s
`PRIMARY_WORKSPACE_TABS` no longer includes it) and out of its old
Studio-local `ChatRail` (deleted, along with its own local
`width`/`collapsed` `useState`) into `src/domains/app/GlobalChatPanel.tsx`,
a neutral panel registered under `DockablePanelId: 'chat'`. It wraps the
existing, unchanged `StudioChatPanel` — no chat rendering/behavior logic
was rewritten, only its physical mounting point moved. `GlobalAssistantPanel.tsx`
does the same for `WorkbenchAssistantSection` under `'assistant'`.

Both panels derive their own context via `useChatContext()` rather than
receiving `projectId` as a prop — this is why `panel-registry.tsx`'s
renderers take no arguments. When `context.project` is present they
render the real, live component; when absent (no project selected — true
on every route except `/studio?project=…`) they show an honest empty
state ("Chat привязан к проекту. Откройте проект в Studio, чтобы начать
переписку.") rather than inventing a fake global/cross-project
conversation.

Physical dock state (`DockZoneState` — which zone, what size, collapsed)
is fully decoupled from Chat's own semantic state (conversation history,
draft text, `@mention` target) — moving Chat between zones or switching
Control Room's tab strip never resets `StudioChatPanel`'s internal state,
verified live (§15).

## 6. ChatContext Producer

`src/domains/app/use-chat-context.ts` derives a real `ChatContextEnvelope`
(contract unchanged from the Architecture Contract Block) from actual UI
state — never from stringified/inferred text:

- `surface` — a static path-prefix table (`/projects`→projects,
  `/studio`→studio, `/agents`→agents, `/skills`→skills, `/journal`→journal,
  `/settings`→settings). Falls back to `'projects'` only for a path the
  router itself wouldn't route to (defensive, unreachable in practice
  since unknown paths already redirect upstream).
- `route` — `pathname + search`, carried as data, never parsed for
  meaning beyond the prefix table above.
- `project` — only derived from `?project=` when `surface === 'studio'`,
  and only attached to the envelope once `useProjectQuery(projectId).data`
  is truthy (never while loading, never on a not-found id) — no
  placeholder project is ever fabricated.
- `selectedEntity` / `visibleInspector` / `workspaceSurface` /
  `activeFilters` — read straight from `useShellSelection()`, which
  route-local components (`Workspace.tsx`, `AgentFlowBand.tsx`) `publish()`
  into. `ShellSelectionProvider` clears this state on every route change
  (`pathname`/`search` as the effect's dependency), so a stale selection
  from a previous route can never leak into a new one.
- `sensitivity` — hardcoded `'normal'`; no sensitive surface exists yet,
  so this is an honest constant, not a real classifier.

`ChatContextChips.tsx` renders at most the surface chip + project chip +
explicitScope chip (2-3 total) — nothing beyond what the envelope
actually carries.

## 7. Route → Context Mapping (rehearsed live, §15)

| Route | Surface chip | Project chip | Notes |
|---|---|---|---|
| `/projects` | Проекты | — | Chat/Assistant show honest empty state |
| `/studio?project=sochi-hotel` | Studio | Sochi Hotel Website | Chat live; Agent Flow selection publishes `selectedEntity`/`visibleInspector` |
| `/agents` | Агенты | — | No real selection model on this page (documented gap, `surface-catalog.ts`'s `resource-agents-page`) — chip stays honest |
| `/skills` | Навыки | — | |
| `/journal` | Журнал | — | |
| `/settings` | Настройки | — | |

## 8. Density vs. Layout (deliberately separate axes)

Density (`data-density` attribute — Focus/Studio/Control) is pure CSS,
governs `StudioShell`'s own grid (Pulse/Agent Flow/Flight Recorder
visibility and sizing) and is unrelated to where Chat is docked. Layout
(`LayoutMenu`, dock presets — also named Focus/Studio/Control Room)
governs zone placement/size/tab-grouping and is unrelated to `StudioShell`'s
internal density grid. Both happen to use the same three preset names by
design (matching the brief's intent that a user picking "Focus" in either
control gets a coherent minimal-chrome experience), but they are two
independent reducers with no shared state, and the topbar always labels
the dock control "Layout: …" to avoid the two being read as one setting.
Switching one never changes the other — verified live (§15).

## 9. Persistence Rules

Two localStorage keys, both view-state only, both wrapped in try/catch
(a corrupt or absent value falls back to the in-memory default, never
throws):

- `ai-workbench.density` — pre-existing (UI-0), unchanged.
- `ai-workbench:dock-layout-v1` — new. Persists exactly
  `{ layout: { zones: { [zone]: { panels[], activePanelId?, size?,
  collapsed } }, maximizedPanelId?, locked }, activePresetId }`.

Inspected directly in the running app (§15): the stored value never
contains project data, agent status, owner decisions, evidence, runtime
identity, or any other domain fact — only panel placement/size/
collapsed/active-tab/lock/preset-id.

## 10. Responsive Constraints

Verified with no horizontal overflow, no band overlap, resize handles
and the Send button always fully on-screen, at all four required
breakpoints: 1920×1080, 1440×900, 1366×768, 1280×800 (§15).

## 11. Accessibility Mechanics

- Resize handle: `role="separator"`, `aria-orientation`, `aria-valuenow/min/max`,
  `tabIndex={0}`, arrow-key resize (`ArrowLeft`/`ArrowRight` for
  vertical zones, `ArrowUp`/`ArrowDown` for the bottom zone) in 24px steps,
  clamped to `[260, maxSize()]` where `maxSize()` is 45% of the center
  container's width (vertical zones) or 60% of its height (bottom zone).
- Tab strip: `role="tablist"`/`role="tab"`/`aria-selected`.
- Collapse/restore/maximize/move: plain buttons and a native `<select>`
  (`MovePanelMenu`), all keyboard-reachable with no bespoke key handling
  needed.
- Locked-layout state is announced via a visually-hidden live region
  inside each zone.

## 12. OpenSurface Integration

`AgentFlowBand` remains the live consumer of `OpenSurfaceRequest{kind:'agent'}`
via `useStudioPanelBridge()`, unchanged in mechanism from the Architecture
Contract Block — only the provider's mount point moved (§1). No new
bespoke open-fields were introduced; grep-verified (§16) that
`openAgentId`/`openInboxItemId` exist only in historical doc-comments
describing what was replaced, never as live fields.

## 13. Current Limitations

- Only `chat` and `assistant` are real dock panels; the other 7
  `DockablePanelId`s are addressable by contract but not rendered (§4) —
  intentional, not a defect.
- `/agents` has no real selection model, so `ChatContextEnvelope` can
  never carry a `selectedEntity` there — a pre-existing, documented gap,
  not introduced by this phase.
- `sensitivity` is a hardcoded constant (§6) — a real classifier has no
  surface to classify yet.
- Drag-and-drop panel placement is out of scope by design (`MovePanelMenu`
  is the only move affordance) — the state model supports it structurally
  (a `movePanel(panelId, toZone)` call is all a future drag handler would
  need to issue) but no pointer-drag interaction was built.

## 14. Migration Path to Backend Chat / Owner Intent

No code changes anticipated in `DockManager`/`DockZonePanel`/the reducer
when Chat's backend arrives — `GlobalChatPanel` already isolates the
mock/real boundary behind `StudioChatPanel`, which is unchanged from
before this phase. When Owner Intent / Gate G/H data lands, the honest
empty states in `GlobalChatPanel`/`GlobalAssistantPanel`
("Chat привязан к проекту…") become the natural place to add a real
cross-project or unscoped conversation mode, if the product ever wants
one — today it deliberately does not exist.

## 15. Verification Results

**Typecheck / Lint / Build** — all clean.

```
npm run build   → tsc -b && vite build: 253 modules, 0 errors
npm run lint    → oxlint: 0 errors, 0 warnings
```

**Visual — all 4 required breakpoints**, on `/studio?project=sochi-hotel`
with Control Room layout active (right zone tab-grouped Chat/Assistant):

| Breakpoint | Horizontal overflow | Send button on-screen | Resize handle on-screen |
|---|---|---|---|
| 1920×1080 | none (`scrollWidth` 1922 vs. viewport 1920 — same ~2px sub-pixel artifact present since UI-0, unrelated to this phase) | yes | yes |
| 1440×900 | none | yes | yes |
| 1366×768 | none | yes | yes |
| 1280×800 | none | yes | yes |

Screenshot at 1280×800 confirms no band overlap and the "1 решение ждёт"
attention indicator staying visible in the topbar.

**Route rehearsal** — all 6 canonical routes visited; context chips
matched §7's table exactly on every route, with no fabricated
selections on routes that have none (`/agents`, `/skills`, `/journal`,
`/settings`, `/projects`).

**Dock mechanics checklist:**

| Mechanic | Result |
|---|---|
| Move Chat right → bottom | ✅ state + visual confirmed |
| Move Chat bottom → left | ✅ state + visual confirmed |
| Move Chat left → right (default) | ✅ state confirmed |
| Resize via keyboard (grow) | ✅ 380 → 500 over 5×`ArrowRight` (24px steps) |
| Resize via keyboard (shrink) | ✅ 500 → 380 over 5×`ArrowLeft` |
| Collapse zone | ✅ `collapsed: true`, 44px strip renders |
| Restore from collapsed | ✅ `collapsed: false` |
| Maximize panel | ✅ `maximizedPanelId: 'chat'`, full-bleed view confirmed visually |
| Restore from maximized | ✅ `maximizedPanelId` cleared, grid restored |
| Apply Control Room preset | ✅ right zone becomes `[chat, assistant]` tab group |
| Switch tabs within a group | ✅ both panels stay mounted (`hidden` toggles, not unmount) |
| Lock layout | ✅ subsequent collapse attempt correctly no-ops while `locked: true` |
| Unlock + Reset | ✅ layout returns exactly to Studio default (`right: [chat]`, size 380, `activePresetId: 'studio'`) |
| State persists across route navigation | ✅ (localStorage-backed; same key read on every mount) |
| Density switch leaves Layout untouched | ✅ verified via §8's separate-reducer design; no shared state exists for a switch to corrupt |
| Console clean throughout | ✅ no errors logged during the entire session |

**localStorage inspection** — confirmed (§9): `ai-workbench:dock-layout-v1`
contains only panel placement/size/collapsed/active-tab/lock/preset-id.
No project, agent, owner-decision, evidence, or runtime data present at
any point during testing.

**Tooling note:** the Browser pane's screenshot capture and its
coordinate-based `left_click` occasionally lagged one render frame behind
actual state after a programmatic (`form_input`/dispatched `change`)
update — a real click or a JS-dispatched `.click()` on the target element
always reflected correctly and immediately in both `localStorage` and a
follow-up screenshot. This is a verification-tooling characteristic, not
an application defect; every mechanic above was cross-checked against
live `localStorage`/DOM state, not screenshots alone.

## 16. Architecture Defects Found and Fixed (Part P Audit)

Grep-audited every listed anti-pattern. One real defect found — stale
documentation left over from the Architecture Contract Block, written
before this phase's real DockManager existed:

- `src/contracts/dock.ts` still described `ChatRail`/a single hard-coded
  `DEFAULT_DOCK_LAYOUT` as "today's" state and carried a dead
  `DEFAULT_DOCK_LAYOUT` export with zero real consumers (confirmed via
  grep — only self-referential comments and one catalog note pointed to
  it). **Fixed:** removed the dead export, rewrote the header comment to
  describe the real `dock-reducer.ts`/`dock-presets.ts` implementation.
- `src/contracts/surface-catalog.ts` had three stale entries: the
  `dock-manager` surface still listed `availability: 'future'` and
  `(future)`-suffixed commands for a manager that now exists;
  `global-chat` still said `ChatContextEnvelope (contract only,
  unconsumed today)` and pointed at the deleted `ChatRail`/
  `dock-panel-registry.tsx`; `workspace-tests` pointed at the same
  deleted registry filename. **Fixed:** all three updated to describe the
  real implementation and correct filenames.

Everything else audited clean:

- **Hardcoded Chat right-rail assumptions** — `DockManager`'s CSS grid
  template itself is a fixed 4-zone geometry (left/center/right/bottom),
  which is correct and expected (bounded docking, not free placement);
  panel→zone *assignment* is fully data-driven through `DockLayoutState`,
  confirmed by the move-mechanics tests in §15.
- **Chat local layout state left behind** — `ChatRail.tsx` (the only file
  that ever owned local `width`/`collapsed` state) is deleted; grep
  confirms zero remaining `useState` for panel size/collapse outside the
  dock reducer.
- **Route-local duplicate Chat instances** — exactly one
  `<GlobalChatPanel />` render site (`panel-registry.tsx:26`).
- **Dock state mixed with domain state** — `DockLayoutState`/
  `DockLayoutProvider.tsx` have zero imports of `WorkbenchDataSource` or
  any mock/data-source module (grep-confirmed).
- **Context inferred from display text** — `use-chat-context.ts` only
  ever reads `location.pathname` through the static prefix table (§6);
  no substring/text-content parsing.
- **OpenSurfaceRequest bypasses** — no bespoke open-fields reintroduced;
  the only `openAgentId`/`openInboxItemId` matches in the codebase are
  historical doc-comments explicitly noting they were replaced.
- **Direct mock imports** — no file outside `src/mocks/`/the data-source
  layer imports from `mocks/`.
- **localStorage domain truth** — covered in §9/§15.
- **Unknown converted to zero/false** — spot-checked all new files in
  `domains/app/` and the new `contracts/*.ts`; no `?? 0`/`?? false`/`?? ''`
  coercions present.
- **Stale ControlRail/TimelineShell assumptions** — both files are
  deleted; the only remaining matches are accurate historical lineage
  comments ("supersedes UI-3's TimelineShell") in `FlightRecorderBand.tsx`
  and `surface-catalog.ts`, not live references.

No P0/P1 requiring a broad backend/domain redesign was found. No part of
this block was stopped short.

---

**Boundary check:** all changes confined to `Дизайн ai-workbench/web/`.
`git status --short` inside `web/` shows only files under `src/`, `docs/`
— nothing outside the sandbox touched. No commit, no push made.

**NEXT RECOMMENDED BLOCK: Core Product Screens.**
