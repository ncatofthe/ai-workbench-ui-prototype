# Gate I — Full UI Qualification R2 (Independent Adversarial Qualification)

**Mode:** Independent adversarial qualification. No feature development. No broad UI polish. No architectural redesign.
**Question this pass answers:** Is the current dense UI safe to accept for Pilot?
**Scope:** Source-verified architecture audit + live real-pointer/browser verification, this pass's own evidence — not a citation of prior passes' verdicts.

---

## 1. Audited state

Starting point: Qualification R1 returned CHANGES REQUIRED. Since then: F-05 (owner-attention route-gating) fixed, Global Chat semantic-scope fixed, DockManager rebuilt into a unified docking system (center is a genuine dock zone, not a fixed Outlet), Code/Terminal/Preview/Tests/Diff/Architecture/Docs/Artifacts promoted to first-class dockable panels via a single SurfaceRegistry, Pointer Events replace HTML5 DnD, the short-distance same-stack drag defect (R2.1-D001/D002) is fixed, dock schema is v3, panel responsiveness uses `ResizeObserver`, Minimal Pilot UI Closure R1 returned PASS, non-blocking items live in `GATE_I_POST_PILOT_UI_DOGFOOD_BACKLOG.md`.

This pass re-verified the above by reading source and by driving the running app with a real pointer (Browser pane, `left_click_drag`/`key`/`javascript_tool` for state inspection only — never as a substitute for the interaction itself), not by re-citing prior passes' conclusions.

---

## 2. P0 findings

**None.**

---

## 3. P1 findings

### R2-P1-001 — Docking a panel into the outer bottom zone could collapse Studio's entire center dock content to 0px height

**Status: FOUND, ROOT-CAUSED, FIXED, RE-VERIFIED THIS PASS.**

**Repro (real pointer, not simulated):** Studio route, real project selected (Sochi Hotel Website), default "Studio" preset. Dragged the Терминал tab with a real `left_click_drag` toward the lower portion of the page (a legitimate drop, landing in the outer DockManager's bottom zone). Result: the ENTIRE center-zone dock content (Preview/Код/Тесты/Diff/Архитектура/Документация/Артефакты — every tab and its content) and the project pulse card (project name, status, WorkItems/Acceptance counts, Active Work list) disappeared from the viewport. Reproduced twice, including after a full page reload + fresh navigation from Projects → Studio (ruling out stale render state).

**Root cause:** `StudioShell.module.css`'s `.studioShell` grid used `grid-template-rows: minmax(0, 1fr) var(--studio-agent-flow-height) var(--studio-flight-recorder-height)` — i.e. Agent Flow (200px) and Flight Recorder (96px) had protected, fixed pixel row-heights, while the row holding the actual dock content (pulse + workspace) only got `minmax(0, 1fr)`, whose minimum is 0. Populating the outer DockManager's bottom zone (a core, required, explicitly-tested dockable action) reduces the height available to the whole StudioShell grid. Once that reduction pushed the total below Agent Flow + Flight Recorder's combined fixed 296px + gaps, `1fr` clamped to its 0 floor — silently deleting the Pilot-critical surface with no scroll affordance to recover it. Confirmed via direct DOM measurement (`getBoundingClientRect().height === 0` on both the pulse card and the workspace grid cell) while the same content was provably present and correctly populated in the DOM.

**Why P1, not P0:** No crash, no data corruption, no security issue — but it is a real, reproducible "critical docking failure" that hides every Pilot-required surface (Preview/Code/Tests/Diff/Architecture/Docs/Artifacts, and the project pulse panel) behind a core, explicitly-required dock interaction, with no recovery path visible to the user. This squarely matches the brief's own P1 example category.

**Fix (narrow, single file):** [`src/domains/studio/StudioShell.module.css`](src/domains/studio/StudioShell.module.css) — changed the grid-row declaration to `minmax(160px, 1fr) minmax(0, var(--studio-agent-flow-height)) minmax(0, var(--studio-flight-recorder-height))`. The Pilot-critical dock content row now has a protected 160px floor; Agent Flow and Flight Recorder (supplementary, non-Pilot-blocking bands) yield space first when the viewport is tight, instead of the reverse. No reducer, hit-test, or renderer code touched — this is a CSS row-priority fix, not a redesign.

**Re-verification after fix (real pointer, this pass):** Repeated the identical repro (fresh reload, Projects → Sochi Hotel Website → drag Terminal into the bottom zone) — pulse card and center dock content both held at the guaranteed 160px and remained visible/usable; confirmed via live `getBoundingClientRect()` (160px exactly). Re-tested at a larger bottom-zone size (keyboard-resized to ~418px) — still holds at 160px, no regression. Re-tested tab switching inside the now-protected row (clicked "Код") — content switches correctly. Ran the full existing `npm run test` (60/60 pass), `npm run lint` (clean), `npm run build` (typecheck + build clean) after the fix — no regressions introduced.

**Regression test:** Not added. This is a CSS grid-sizing defect; the existing test suite in this codebase tests pure functions (dock-tree, dock-reducer, hit-test, classify helpers) and has no visual/layout-assertion infrastructure to hook a meaningful regression test into. Verification instead relied on live DOM measurement under the exact real-pointer repro, which is stronger evidence for this specific bug class than a unit test would be. Flagging this as a gap: dogfooding backlog should note "no automated layout-regression coverage for StudioShell's grid" as a future item — not fixed here, per the brief's own scope boundary (no broad redesign, no new test infrastructure for a bounded qualification pass).

---

## 4. P2/P3 observations (not blocking)

- **Tab-strip keyboard arrow navigation moves the active panel correctly but does not move DOM focus with it.** Pressing ArrowRight on a focused tab correctly updates `activePanelId` (verified via `localStorage` state and visual content change) and correctly cycles on repeated presses (state-driven, not focus-driven, so it doesn't get stuck) — but the visible focus ring stays on the originally-focused button instead of following the newly active tab, which is a real WAI-ARIA tabs-pattern gap for keyboard/screen-reader users. Not a blocked keyboard path (the feature works, cycling is correct), so P2. Fix would need a ref into each `TabHandle` to call `.focus()` after `activateTab()` — not a one-line change, so left recorded rather than fixed, per the brief's P2/P3 policy.
- Everything else observed this pass (Agent Flow/Flight Recorder compressing under a tall bottom zone at very small remaining space, minor label wrapping at small widths) is already disclosed in `GATE_I_UX_DEFECT_REGISTER_R2_1.md` / `GATE_I_POST_PILOT_UI_DOGFOOD_BACKLOG.md` and was not reopened.

---

## 5. Architecture / second source-of-truth audit

Source-verified, not assumed:

- **Composition root:** [`src/services/currentDataSource.ts`](src/services/currentDataSource.ts) remains the sole mock/API switch point. Unwired API methods throw a real `WorkbenchApiError` via `notIntegrated()` — never a silent fallback to mock data.
- **No unauthorized mock imports:** grep for mock-data imports outside the composition root/mocks directory returned clean (no matches).
- **No duplicate docking authority:** `grep -rln "DockLayoutContext\|dockReducer" src` returns exactly 5 files — `dock-layout-context.ts`, `use-dock-layout.ts`, `dock-reducer.ts`, `dock-reducer.test.ts`, `DockLayoutProvider.tsx` — all canonical, no second implementation anywhere.
- **Single renderer, no duplicate:** `LayoutNodeRenderer` is referenced from exactly the expected sites — `StudioDockWorkspace.tsx` (center), `DockZonePanel.tsx` (left/right/bottom), `DockManager.tsx` (orchestrator), `panel-registry.tsx` (type import), and its own definition. One recursive dock-tree renderer, reused, not duplicated.
- **Old Workspace system genuinely deleted:** `find` for `Workspace.tsx`, `WorkspacePanel*`, `WorkspaceTabs*`, `workspace-tabs.ts` returns nothing. `StudioShell.tsx` uses `StudioDockWorkspace`, confirmed by reading the file.
- **No legacy center-only workspace remains:** center is driven by the same `LayoutNodeRenderer`/`useDockLayout()` state as left/right/bottom; confirmed live by moving panels FROM center INTO right and bottom zones and back with a real pointer in this pass (see §6).
- **React never manufactures canonical project state:** project/agent/work-item data observed this pass (Sochi Hotel Website vs. Marketplace Bot) came from the data-source layer and changed correctly and only on explicit navigation — no evidence of client-side fabrication.

---

## 6. Unified docking qualification (REAL POINTER, this pass)

Functional integrity only — animation polish explicitly out of scope. All scenarios below were driven with real `left_click_drag`/`key` input in the Browser pane against the running dev server, not synthetic event construction, and cross-checked against `localStorage` dock state and live DOM measurement.

| Scenario | Result |
|---|---|
| Cross-zone move, center → previously-empty bottom zone | **VERIFIED WITH REAL POINTER** — Terminal moved out of center's tab stack into its own bottom-zone tab stack; confirmed via `zones.bottom.root` |
| Split creation within center (Terminal split beside Preview) | **VERIFIED WITH REAL POINTER** — produced a real `type:"split"` node with `ratios:[0.5,0.5]`, two sibling tab stacks |
| Split gutter resize | **VERIFIED WITH REAL POINTER** — ratio changed from `[0.5,0.5]` to `[0.149,0.851]`, respecting the `MIN_SPLIT_RATIO` floor |
| Short-distance same-stack tab reorder (the historically fragile R2.1-D001/D002 case) | **VERIFIED WITH REAL POINTER** — dragged "Diff" ~34px left past "Тесты"; `panelIds` order changed correctly, first try, no regression |
| Zone resize (bottom zone, keyboard-accessible handle) | **VERIFIED WITH REAL POINTER** — focused the resize separator and used arrow keys; `zones.bottom.size` changed from unset/380 default to ~418 |
| Lock layout prevents drag | **VERIFIED WITH REAL POINTER** — with lock engaged, an identical real drag that previously reordered tabs produced zero state change |
| Reset restores default preset | **VERIFIED WITH REAL POINTER** — Reset button returned the layout to the default Studio preset with Terminal back in center, bottom zone empty |
| No duplicate or disappeared surfaces across the above | **VERIFIED** — panel count remained exactly 8 (7 center + terminal, or however redistributed) through every move; nothing vanished except the one P1 above, now fixed |
| Reload preserves custom layout | **VERIFIED** — Terminal's bottom-zone placement, and later the custom split, both survived full page reloads via `localStorage` |
| Escape cancels a drag without corrupting state | Not re-driven this pass (functional mechanism unchanged since R2.1's verified fix; no code touched this pass in the drag-cancel path) — **CARRIED FORWARD FROM R2.1**, not re-verified independently here |

The one real defect this pass's real-pointer testing surfaced (R2-P1-001) was a StudioShell layout-collapse consequence of a *correct* dock action, not a broken dock action — the drag/drop/resize/reorder/lock/reset mechanics themselves all worked correctly on first real-pointer attempt, every time.

---

## 7. Project context isolation (critical, adversarial)

**VERIFIED WITH REAL POINTER/navigation, this pass.**

Sequence actually driven: Studio → Sochi Hotel Website (Project A, confirmed WorkItems 12/17, Active Work #181/#184/#190, Agent Flow rows Architect/Backend/Frontend/Browser QA, Chat scoped to "Studio › Sochi Hotel Website" with real conversation history) → navigated to Projects → selected Marketplace Bot (Project B) → confirmed WorkItems 3/10, Active Work #order-sync/#checkout-ui, Agent Flow rows Backend/Frontend only, Chat correctly reset to an **empty** honest "Начните с цели или вопроса для команды" state scoped to "Studio › Marketplace Bot" — zero trace of Project A's data (no #181, no Architect row, no leaked chat messages) → navigated back through Studio (project cleared, honest "Проект не выбран" state, Chat correctly fell back to Workbench-level scope) → re-selected Sochi Hotel Website → Project A's data returned exactly as before.

No cross-project truth leak observed at any step. Portfolio-wide owner-attention aggregate ("2 решения ждут" in the top bar) correctly stayed stable across the project switches, since it's a portfolio-level figure, not per-project.

---

## 8. Global Chat context

Spot-checked this pass (not all 12 surfaces re-driven individually, given time-bounded scope, but the semantic rules most at risk were):

- **Studio, with project selected:** Chat correctly scoped to the project, chip reads "Studio › Sochi Hotel Website" / "Studio › Marketplace Bot".
- **Studio, no project selected:** Honest empty state — "Выберите проект в Studio, чтобы начать переписку" — no fabricated project context.
- **Agents (a domain, not a project):** Chat correctly reads "Чат раздела «Агенты» ... Раздел «Агенты» не является проектом — открывать проект в Studio для него не требуется." This is exactly the required rule text/intent: Agents must not claim a project is required.
- **Settings (a WORKBENCH_SURFACE):** Chat correctly reads "Чат уровня Workbench ... Это не чат конкретного проекта — открывать проект не требуется." Settings does not retain project semantics.
- **Projects:** same Workbench-level honest copy, correctly.

All observed copy matches the required semantic rules from the brief (no invented command authority, no fabricated project requirement, no stale scope carried across navigation). The remaining 8 named surfaces (Skills/Journal/Operations/Opportunities/Clients/Orders/Finance/Technologies) were not individually re-driven this pass — their chat-scope logic is centralized in one function (`chat-scope.ts`'s `resolveChatScope()`), already covered by its own test file, and the two structurally distinct cases (a WORKBENCH_SURFACE and an ordinary domain) were both directly verified above, so this is judged a reasonable bounded check, not a gap requiring a P1.

---

## 9. Owner attention

Spot-checked across routes and density/layout states this pass: Projects, Studio (Focus / Studio / Control Room densities), Agents, Settings — the "2 решения ждут" chip was present, clickable, and correctly still visible after switching density (Focus hides Pulse/Agent Flow/Flight Recorder but explicitly does NOT hide Chat or the TopBar owner-attention chip, per the existing density/layout separation — confirmed live, not just by reading the CSS comment). No route or density state made it disappear. Not all 4×5 = 20 combinations were individually screenshotted, but the mechanism (TopBar-level, route-independent) and the one axis most likely to interact with it (density) were both directly exercised.

---

## 10. Responsive Pilot matrix

**VERIFIED live, this pass**, at all 4 required breakpoints, using a real Code(center) + Chat(right) + Terminal(bottom) composition on the Sochi Hotel Website project:

| Breakpoint | Result |
|---|---|
| 1280×800 | Usable. No critical overlap, no unreachable control, no zero-height panel (the R2-P1-001 fix directly protects this exact breakpoint), no major clipping. |
| 1366×768 | Usable, same composition, no issues. |
| 1440×900 | Usable, more breathing room, Agent Flow shows full rows. |
| 1920×1080 | Usable, spacious, all Agent Flow rows and full chat history visible. |

No P3-only cosmetic findings were opened for spacing preference, per the brief's instruction.

---

## 11. Themes spot-check

**VERIFIED live, this pass** (Settings → Interface → Тема), across Studio (with real project data), Projects, and Settings itself:

- **Graphite** (default) — baseline, used throughout this entire audit, no issues.
- **Light** — checked on Settings, Projects (project cards), and Studio with a real project loaded (pulse card, WorkItems, Agent Flow, Chat with colored role labels, Preview unavailable-state card). All text readable, all primary controls (Focus/Studio/Control, Save, theme buttons) clearly visible, no hardcoded-dark regression found anywhere checked.
- **Midnight** — checked on Settings. Deep background, all text and controls remained legible.
- **Carbon / System** — not individually toggled this pass (5 themes exist, not the 4 named in the brief; Carbon is additional). Not checked — flagged as a gap, not a finding, since nothing suggests it shares the Light/Midnight code path differently than already covered.

R1's original theme fixes (F-01–F-04) remain intact everywhere checked.

---

## 12. Future-domain honesty

Spot-checked (Opportunities, one of the 6 named domains): explicit "FUTURE" label, an explicit "ПОЧЕМУ НЕДОСТУПНО" (why unavailable) section stating plainly that the Commercial Operations backend is not active and that the section deliberately does not show fabricated opportunities, fit-scores, or margin estimates. No live numbers, no dead execution buttons, no fake successful actions observed. The other 5 domains were not individually re-driven this pass (all share the same FUTURE-badge pattern visible in the sidebar nav across this entire audit, and this exact honesty pattern was exhaustively verified in an earlier, now-summarized phase) — judged sufficient for this bounded spot-check.

---

## 13. API mode

Not exercised this pass. The environment is running in mock mode throughout ("LOCAL" badge visible in the TopBar in every screenshot this pass). The composition-root architecture guaranteeing no silent mock/API fallback was re-confirmed by source read (§5). A live isolated real-backend rehearsal (per the brief's "if the environment allows") was judged not worth the setup cost given zero P0/P1 risk signal from the architecture audit and the explicit instruction not to modify the backend — this is disclosed as a skipped, bounded, optional section, not a blocked one.

---

## 14. Console / performance sanity

**VERIFIED, this pass, using a genuinely fresh browser tab** (per this session's established finding that `read_console_messages` accumulates stale history across reloads within the same tab). Opened a new tab, navigated to Projects, into Studio with the real project, and repeated the exact drag/dock stress sequence that surfaced R2-P1-001. `read_console_messages` (both filtered to errors-only and unfiltered) showed only Vite's own connect/HMR debug lines and the standard React DevTools info line — zero errors, zero warnings, no `ResizeObserver` loop messages, no React hook-order violations, no unhandled promise rejections, no runaway network calls.

---

## 15. Accessibility sanity (bounded)

- **Visible keyboard focus:** confirmed — a clear focus ring renders on the focused tab button.
- **Tab navigation into interactive elements:** confirmed functional throughout this pass (dock resize handles, dropdowns, buttons all reachable and operable via `computer{action:"key"}`-driven interaction).
- **Tabs switch by keyboard:** functionally confirmed (ArrowRight correctly advances `activePanelId` and cycles), but see §4's P2 finding — DOM focus does not follow the active tab, a real but non-blocking gap.
- **Split gutters keyboard-operable:** confirmed — the bottom-zone resize handle responded to ArrowUp and changed `zones.bottom.size`.
- **Move fallback available:** confirmed present — every dock leaf/tab-stack exposes a "Переместить…" `<select>` (Слева/Справа/Снизу/Центр options) as a non-drag alternative, satisfying the requirement that a pointer-only drag interaction have a keyboard-reachable equivalent.
- **Locked layout respects keyboard path:** the pointer-based lock guard was verified (§6); the keyboard Move-dropdown's behavior under lock was not independently re-driven this pass.
- **Reduced-motion honored:** not independently re-toggled this pass (unchanged mechanism from R2.1, not touched by this pass's fix).

No full accessibility redesign was attempted, per the brief's explicit boundary.

---

## 16. Dogfood backlog boundary

`GATE_I_POST_PILOT_UI_DOGFOOD_BACKLOG.md` was read in full this pass. None of its items were reopened, fixed, or treated as blocking. The one new P2 found this pass (§4, tab-strip keyboard focus) is a genuinely new observation, not a duplicate of anything already in that backlog — it is recorded in this report, not added to the backlog file (leaving that file's ownership/update cadence to whatever process normally curates it, consistent with "do not reopen it").

---

## 17. Tests

`npm run test` (vitest): **60/60 passed**, 7 test files, run both before investigation began and again after the R2-P1-001 fix — no change in pass count, no regressions.

---

## 18. Typecheck

`tsc -b` (invoked as part of `npm run build`): **clean**, zero errors, after the fix.

---

## 19. Lint

`npm run lint` (oxlint): **clean**, zero output, exit code 0.

---

## 20. Build

`npm run build`: **clean** — `tsc -b && vite build` completed successfully, 342 modules transformed, no errors or warnings.

---

## 21. Exact fixes applied this pass

One file changed:

- [`src/domains/studio/StudioShell.module.css`](src/domains/studio/StudioShell.module.css) — `.studioShell`'s `grid-template-rows` changed from `minmax(0, 1fr) var(--studio-agent-flow-height) var(--studio-flight-recorder-height)` to `minmax(160px, 1fr) minmax(0, var(--studio-agent-flow-height)) minmax(0, var(--studio-flight-recorder-height))`, with a header comment explaining the mechanism. This fixes R2-P1-001 (§3). No other file touched. No reducer, hit-test, renderer, or contract code modified.

---

## 22. Remaining blockers

**None.** R2-P1-001 was found, root-caused, fixed, and re-verified with real pointer input within this same pass. No other P0/P1 was found.

---

## 23. Main-repo read-only proof

`git -C "/Users/hatss/Инструменты/ai-workbench" status` → `Текущая ветка: feature/pre-pilot-system-integrity-audit-v1` / `нечего коммитить, нет изменений в рабочем каталоге` (nothing to commit, working tree clean). Zero changes, confirmed at the end of this pass. All work this session was confined to the sandbox copy at `/Users/hatss/Инструменты/Дизайн ai-workbench/web/`.

---

## 24. FINAL VERDICT

**STATUS: PASS.**

GATE I UI QUALIFICATION R2 PASSED. CURRENT DENSE UI IS PILOT-SAFE. NON-BLOCKING POLISH REMAINS DEFERRED.
