# Gate I — Workspace Infrastructure (v1)

Builds the real dense engineering workspace surfaces inside Studio: all 8
Workspace tabs (Preview/Code/Terminal/Tests/Diff/Architecture/Docs/
Artifacts) now have a genuine component, not a shared `RoutePlaceholder`.
This is frontend workspace infrastructure and product UX — not the real
backend cutover. Nothing here invents a backend authority, a Gate G event,
a Gate H finding, fake terminal execution, or fake filesystem truth; every
surface with no real data source renders an honest, structurally-typed
unavailable state.

## 1. WorkspaceHost Architecture

`Workspace.tsx` is unchanged in shape (tab strip + active panel), but now
does three additional things:

- Reads/writes view state via `workspace-view-state.ts`
  (`localStorage['ai-workbench:workspace-view-v1']`): `activeTabId`,
  `moreExpanded`, `previewViewport`. Same read-once/write-on-change
  pattern as `DensityProvider`/`DockLayoutProvider` — corrupt/absent
  storage falls back to defaults, never throws.
- Owns `previewViewport` (lifted up from Preview so it can persist
  alongside the tab selection) and passes it + a setter down through
  `WorkspacePanel`.
- Still publishes `workspaceSurface` into `ShellSelectionContext` on every
  active-tab change — unchanged mechanism from the prior phase.

Verified live: density switching never touches this component (Focus/
Studio/Control are a pure CSS attribute elsewhere — `Workspace` never
remounts), so open tab state already survived density changes with zero
new code required. A route/project change (`?project=` changing) doesn't
remount `Workspace` either — the persisted tab carries over as a view
preference, never re-derived from or fabricated for the new project.

## 2. Surface Taxonomy

| Tab | Real data? | Component |
|---|---|---|
| Preview | no (real viewport toolbar only) | `preview/PreviewPanel.tsx` |
| Code | no | `code/CodePanel.tsx` |
| Terminal | no | `terminal/TerminalPanel.tsx` |
| Tests | **yes** (unchanged from UI-10) | `tests/TestsPanel.tsx` |
| Diff | **yes** (unchanged from UI-10, +evidenceRef) | `diff/DiffPanel.tsx` |
| Architecture | no | `architecture/ArchitecturePanel.tsx` |
| Docs | no | `docs/DocsPanel.tsx` |
| Artifacts | no | `artifacts/ArtifactsPanel.tsx` |

`WorkspacePanel.tsx` now dispatches to all 8 real components — no
`RoutePlaceholder` fallback left anywhere in Workspace. Every panel
manages its own scroll/padding (`WorkspacePanel`'s wrapper is now always
flush) since several have their own toolbar chrome (Preview's viewport
bar, Terminal's status bar, Code's file tree).

## 3. Code Architecture

No filesystem projection exists in `WorkbenchDataSource` today (confirmed
before implementing — no `listProjectFiles`/`getFileContent`-shaped
method anywhere) — `CodePanel` renders the real intended two-pane
structure (file tree + tab strip/editor area) with an honest unavailable
state in both, never a populated fake repo tree.

**Monaco — evaluated and deliberately deferred.** This project has zero
code-splitting anywhere: one JS bundle (423KB raw / 127KB gzip before
this slice), no `React.lazy`, no dynamic `import()`, no
`build.rollupOptions.output.manualChunks`, and no Vite worker
configuration (Monaco needs its own web workers — typically via
`vite-plugin-monaco-editor`, not present). Wiring that scaffolding up now,
with no real file content to show yet, is exactly the "risky bundler
change" the brief says to avoid. Deferred integration plan: when a real
filesystem projection exists, add `React.lazy(() => import('@monaco-editor/react'))`
behind the Code tab specifically (so Monaco only loads when a user opens
it, not on first paint), plus `vite-plugin-monaco-editor` for its worker
entries — a self-contained, low-risk addition at that point since it
would ship in its own chunk.

## 4. Manual Edit Contract

`view-models/CodeFileView.ts` models the chain the brief specifies:

```
Source Revision N
    -> owner edit
    -> proposed/manual change      (ManualEditState: 'dirty')
    -> canonical apply command     ('applying' — no command exists yet)
    -> Revision N+1                ('applied')
    -> affected context/evidence may become stale
    -> agents reread/rebase        ('stale_source' / 'rebase_required')
```

`ManualEditState` is a closed 8-value union (`clean | dirty | applying |
applied | apply_failed | conflict | stale_source | rebase_required`).
Nothing in this slice ever sets a state to `'applied'` — there is no
apply command in `WorkbenchDataSource` to confirm it, and React never
writes project files directly. `CodePanel`'s unavailable state lists the
contract's user-facing vocabulary (open tabs, dirty indication, apply/
discard, read-only, stale revision, conflict/rebase) as `futureFields`,
communicating the intended shape without executing any of it.

## 5. Terminal Architecture

`view-models/TerminalSessionView.ts` defines `TerminalSessionStatus`
(`unavailable | disconnected | connected | running | exited`),
`TerminalCommandRequest`, `TerminalOutputChunk`, `TerminalExitResult` —
types only, no fixture, no `WorkbenchDataSource` method.
`TerminalPanel.tsx` always renders `status: 'unavailable'` with a real
status-bar dot (colored per status, ready for the other 4 states once
real). No fake prompt: there is no input field at all, nothing echoes
typed text.

**xterm.js — evaluated and deferred for the identical reason as Monaco**
(no code-splitting infrastructure). Deferred plan: `React.lazy` +
`@xterm/xterm` behind the Terminal tab once a real session/output stream
exists; commands would go through a future backend workspace authority,
never a direct browser → shell call (there is no code path anywhere in
this slice that executes a command).

## 6. Preview Architecture

Preview is the generated/running **application** — explicitly distinct
from the External Browser Operator (`contracts/future-projections.ts`'s
`ConnectionView`/`ExternalSessionView`, a separate future concept never
referenced here). `view-models/PreviewSessionView.ts` defines
`PreviewSessionStatus` (`unavailable | not_running | running | error`)
and `PreviewViewport` (`desktop | tablet | mobile`) — no fixture, no
`WorkbenchDataSource` method, so the stage always shows the honest
`not_running` state. No Gate H DTO (BrowserFinding, visual-QA overlay,
finding navigation) was invented — those arrive, if ever, as their own
real contract once Gate H data exists.

**What IS real today**: the viewport toolbar. Desktop/Tablet/Mobile is
pure, functional view state (persisted via `workspace-view-state.ts`) —
clicking it visibly resizes the device frame (`max-width` transition,
`prefers-reduced-motion`-guarded) even with no real target to preview.
Refresh/"Open externally" are rendered, visibly disabled
(`title="Нет активного preview-таргета"`) rather than omitted, per Part
F — their purpose stays legible without pretending they work.

## 7. Tests / Evidence Relationship

**Unchanged from UI-10 — already correct.** `TestRunView.status`/
`freshness` are type aliases of `EvidenceStatus`/`EvidenceFreshness`
verbatim; `TestRunRow` renders status and freshness as two visually
distinct signals (never collapsed), so **PASS + STALE never reads as a
plain green "done."** No second test truth model was created or needed.

This slice's only Tests changes: (1) expanding a row now publishes
`selectedEntity:{kind:'test', id, label}` + `visibleInspector:'test-detail'`
into `ShellSelectionContext` (the one genuinely real new Workspace
selection this slice adds — Tests is the only surface with real current
data); (2) `TestsPanel` is now the live consumer of
`OpenSurfaceRequest{kind:'test'}`, mirroring `AgentFlowBand`'s exact
pattern (find the matching run, expand it, `consumeOpenSurface()`); (3)
`TestsPanel`/`TestRunRow` are now ALSO the body of a dockable panel (§9).
No Run/Rerun controls were added — no real command exists in
`WorkbenchDataSource`, so the surface stays read-only as required.

## 8. Diff Architecture

**Unchanged from UI-10, plus one additive field.**
`FileChangeView` gained `evidenceRef?: string` — an id into
`EvidenceView`, the exact same cross-reference pattern `TestRunView`
already used. Populated only where a real fixture pairing genuinely
exists: `diff-bookings-api` (backend, revision 121) now points at
`ev-backend-tests` (backend test evidence, also revision 121) — both
already-real `'sochi-hotel'` fixtures, connected meaningfully rather than
fabricated. The other 3 file changes correctly list `'evidenceRef'` in
`unavailableFields`. `FileChangeCard` shows `Evidence: <id>` only when
present. No freshness is computed from this link — Diff never re-states
Evidence's own status/freshness, it only points at it.

Still no base/candidate revision *pair*, no diff hunks, no fabricated Git
state — `revisionFrom` remains unavailable on every fixture, exactly as
before.

## 9. Architecture / Docs / Artifacts

Three new, structurally real, data-empty surfaces:

- **Architecture** (`view-models/ArchitectureView.ts`:
  `ArchitectureDecisionView`, `InterfaceContractView`) — no fabricated
  dependency graph, no client-side repository parsing. A future frontend
  consumes projections; this slice defines their shape only.
- **Docs** (`view-models/ProjectDocView.ts`) — the PROJECT's own
  documentation, explicitly distinct from Workbench's own Settings docs.
- **Artifacts** (`view-models/ArtifactView.ts`) — `ArtifactKind`/
  `ArtifactStatus` (the latter reusing the same closed vocabulary as
  Evidence/Tests, not a new enum), an `evidenceRef` seam matching Diff's.
  No fake download button anywhere — `downloadUrl` is optional and never
  populated.

All three render the shared `UnavailableNotice` with a `futureFields`
list naming their intended shape — no shared component was duplicated to
build them (same primitive Skills/Journal/Settings already use).

## 10. Workspace Selection / Chat Context

`SelectedEntityKind` (`contracts/chat-context.ts`) gained exactly one new
value: `'test'`. `'diff-file'`/`'artifact'`/`'architecture-decision'` were
deliberately NOT added — none of those surfaces has a real per-item
inspector destination yet (Part O: "only implement destinations that
genuinely exist now"); a selected diff file, if one is ever added, is
already representable via the existing generic `'file'` kind. Chat
context chips remain restrained throughout — `ChatContextChips.tsx` was
not touched; it already renders at most surface + project +
explicitScope, never `workspaceSurface` or `selectedEntity` as their own
chips, so this requirement needed no new code.

Verified live across all 8 tabs (§17): `workspaceSurface` updates
correctly on every tab change, `selectedEntity` publishes correctly only
from Tests (the one surface with a real selection), and no other surface
ever fabricates a selection.

## 11. OpenSurface Mappings

`OpenSurfaceKind` gained exactly one new value: `'test'`, with
`TestsPanel` as its live consumer (§7). No other new kind was added — a
future Chat "покажи diff"/"открой evidence"/"покажи этот файл" already
resolve to existing mechanisms (`workspaceSurface`, the existing
`'evidence'`/`'file'` kinds) without a new bridge field. No special-case
bridge fields were introduced anywhere (grep-verified, §16).

## 12. Persistence Policy

`localStorage['ai-workbench:workspace-view-v1']` stores exactly
`{ activeTabId, moreExpanded, previewViewport }` — inspected directly in
the running app (§17): never file contents, terminal output, test
status, evidence, artifact truth, or source revisions. Combined with the
pre-existing `ai-workbench.density` and `ai-workbench:dock-layout-v1`
keys, exactly 3 keys exist in `localStorage` after this slice, all view
state.

## 13. Heavy Panel Lifecycle Policy

Contract/policy statement (no new runtime built where none exists yet):

| Surface | Lifecycle |
|---|---|
| Chat / Assistant | persistent — mounted, hidden via the `hidden` attribute on tab-group switch/zone move (established prior phase) |
| Tests (center tab or dock panel) | persistent while mounted — lightweight (a table), no reason to suspend; both mount points share one query cache |
| Terminal session | future: persistent while connected (no session exists to suspend today) |
| Preview / running app | future: lifecycle-aware — should pause/reload on visibility change once a real target exists; not applicable today (nothing runs) |
| Code editor | future: preserve open-buffer/view state across tab switches, exactly like Chat's "never unmount on switch" pattern, once real files can be open |
| Architecture / Docs / Artifacts | lightweight `UnavailableNotice` bodies — no lifecycle concern, cheap to mount/unmount either way |

No new "never unmount" heavy component was created blindly — Terminal/
Code/Preview stay simple, cheap-to-mount components today precisely
because they hold no real session/buffer state yet to preserve.

## 14. Dependency Decisions

Per the mandated pre-check: read `package.json` (React 19, Vite 8,
TanStack Query 5, react-router 7, zustand — no Monaco, no xterm, no
code-splitting anywhere) and `vite.config.ts` (bare `@vitejs/plugin-react`
only) before writing any surface. Decision: add zero new dependencies
this slice. Both Monaco and xterm are explicitly deferred (§3, §5) with a
concrete, low-risk future integration plan (lazy-loaded, own chunk, added
only when real data exists to justify the bundle cost) rather than
brought in now for surfaces that would render an honest empty state
regardless. `package.json` in `web/` was not modified.

## 15. Backend Seams for Next Slice

- `WorkbenchDataSource` needs, in rough priority order for a real
  cutover: a filesystem projection (`listProjectFiles`/
  `getFileContent`) + an apply-edit command for Code; a terminal
  session/command channel for Terminal; a running-preview-session lookup
  for Preview; `ArchitectureDecisionView[]`/`InterfaceContractView[]`
  projections for Architecture; `ProjectDocView[]` for Docs;
  `ArtifactView[]` for Artifacts.
- Tests/Diff need no new backend seam — `listProjectTestRuns`/
  `listProjectFileChanges` already exist and are unchanged.
- The Manual Edit Contract's `'applying'`/`'applied'` states need a real
  apply command with a confirmed new revision id — the frontend shape
  (`ManualEditView`) is ready to receive it without a further type
  change.

## 16. Architecture Audit (Part X)

Grep-audited every listed anti-pattern; all clean:

- **Fake terminal behaviour**: no input field, no echo logic — only a
  doc comment explicitly disclaiming it.
- **Fake filesystem data**: no hard-coded file paths in `CodePanel`.
- **Fake preview target**: no hard-coded URL anywhere in `PreviewPanel`.
- **Duplicated Tests/Diff truth**: only the existing fixtures/
  `MockWorkbenchDataSource` produce `TestRunView`/`FileChangeView`; no
  second producer.
- **Direct mock imports**: none outside `mocks/`/`services/`.
- **Project data in localStorage**: confirmed exactly 3 keys, all view
  state (§12).
- **Workspace selection based on visible labels**: `TestsPanel`'s
  `selectedEntity` uses `expanded.id`/`expanded.title` — real
  `TestRunView` fields, never parsed display text.
- **New OpenSurface special cases**: none — exactly one new closed-union
  value (`'test'`), no bespoke field.
- **Gate H DTO invention**: none — `PreviewSessionView.ts`'s own header
  explicitly disclaims BrowserFinding/visual-QA types.
- **Gate G DTO invention**: none — no `StudioEvent`-shaped type outside
  the pre-existing `FlightRecorderEntryView`/`FlightRecorderTable`.
- **Direct browser → shell execution**: none.
- **React writing project files directly**: none — no write path exists
  anywhere in Code's contract or component.
- **Manual edit shown canonical before backend acknowledgment**: no code
  path ever sets `ManualEditState` to `'applied'`.
- **PASS interpreted as CURRENT**: none — `TestRunRow` keeps them
  visually and structurally separate, unchanged from UI-10.
- **Unavailable interpreted as empty**: `TestsPanel`/`DiffPanel` still
  gate on `isSuccess`, not `isLoading` (unchanged, re-verified).
- **Duplicate center/dock component state**: `GlobalTestsPanel` renders
  the literal same `TestsPanel` component behind the same
  `useTestRunsQuery` cache key as the center tab — verified live, both
  mount points showed identical data simultaneously (§17 screenshot).

No P0/P1 requiring backend/domain redesign was found. No part of this
block was stopped short.

## 17. Verification Results

**Typecheck / Lint / Build** — clean throughout (final: 297 modules, 0
errors, 0 warnings).

**Visual — all 4 required breakpoints**, checked with the densest
configuration active (Control Room layout, Tests docked bottom, Chat+
Assistant tab-grouped right, Artifacts tab open in center): 1920×1080,
1440×900, 1366×768, 1280×800 — zero horizontal overflow, no overlap, tab
bar correctly becomes horizontally scrollable rather than overflowing the
page at the narrowest width.

**Workspace rehearsal** — all 8 tabs visited on `/studio?project=sochi-hotel`,
console clean throughout:

1. Preview — viewport toolbar functional (Desktop/Tablet/Mobile,
   persisted), honest not-running state, Refresh/Open-externally
   disabled.
2. Code — file tree + editor both honestly unavailable, Manual Edit
   Contract fields listed.
3. Terminal — UNAVAILABLE status bar, no fake prompt.
4. Tests — PASS+STALE correctly distinct; row expand publishes
   `selectedEntity`; also verified as a dock panel (below).
5. Diff — `evidenceRef` shows on the one linked file change only.
6. Architecture — honest unavailable, future-fields list.
7. Docs — honest unavailable, future-fields list.
8. Artifacts — honest unavailable, future-fields list.

**Dock/Chat mechanics**:
- Global Chat present and usable on every tab.
- Chat context (`surface`/`project` chips) correct and restrained on
  every tab — verified via direct DOM read of `ChatContextChips`.
- Applying the Control Room layout preset docks Tests at the bottom
  alongside Chat+Assistant tab-grouped right — screenshot confirms the
  bottom-docked Tests panel shows the identical 4 rows (Backend/Frontend/
  Integration/Browser, same PASS/STALE states) as the center Tests tab,
  proving no duplicated state.
- Bottom-dock collapse/restore re-verified working with Tests present.
- `localStorage` inspected directly: exactly 3 keys
  (`ai-workbench.density`, `ai-workbench:dock-layout-v1`,
  `ai-workbench:workspace-view-v1`), all view state, confirmed by reading
  the raw values.
- Workspace tab selection (`activeTabId: 'artifacts'`) survived a Focus
  density switch with zero code needed for that guarantee (§1).
- Workspace view state (including `previewViewport: 'tablet'`) survived a
  full page reload, confirmed by re-reading `aria-pressed` on the Tablet
  button after navigation.

**Regression check** — Projects, Agents/Team, Skills, Journal,
Settings/Interface all re-visited: console clean, no shell regressions
from this slice's changes.

---

## 18. Deferred Items

- Real Monaco/xterm integration (§3, §5) — deferred with a concrete
  lazy-loaded plan, not attempted this slice.
- Real filesystem/terminal/preview/architecture/docs/artifacts backend
  seams (§15) — none exist yet; all six surfaces are honest shells.
- Dockable Terminal/Diff panels — evaluated and skipped ("no real benefit
  yet" per Part P); only Tests was made dockable, as a bounded proof of
  the pattern.
- A Code file-tree/editor resizable split — deferred; no split-pane
  primitive exists anywhere in this codebase yet (`DockZonePanel`'s
  resize math is single-purpose, not extracted into a reusable hook), and
  building one now for a pane with no real content would be premature.

**Boundary check:** all changes confined to `Дизайн ai-workbench/web/`.
`git status --short` inside `web/` shows 87 changed paths, all under
`src/`/`docs/`. Main repo and the Gate F worktree both show 0 changes
throughout. No commit, no push.

**NEXT RECOMMENDED BLOCK: Backend Cutover.**
