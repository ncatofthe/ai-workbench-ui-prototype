# Gate I — UX Defect Register (R2.1)

Findings from live visual/pointer verification during the Unified Workspace Docking Remediation R2.1 pass. Each entry reflects a defect actually reproduced and (unless marked otherwise) fixed and re-verified this pass — not a hypothetical or a grep result.

---

## R2.1-D001 — Short-distance same-stack tab drops silently failed

**Severity:** P1 (this was the exact defect §3 of the R2.1 brief required to be explicitly solved)
**Route/surface:** Studio, any multi-panel tab stack (reproduced in center's default 8-panel composition)
**State/layout:** Default "Studio" preset, dragging "Код" a ~40px distance left, toward "Preview"'s tab.

**Problem:** Dragging a tab a short distance within its own stack did nothing — no reorder, no visual feedback, the gesture was silently swallowed.

**Root cause:** `hitTestDockTarget` only recognized a drop target when `document.elementFromPoint()` landed precisely on an element carrying `data-dock-tab-index` (an individual tab button). Tab buttons sit only 2px apart (`.tabStrip`'s `gap: 2px`); a real pointer's exact pixel — even after a deliberate, correctly-aimed drag — frequently lands in that gap or in the strip's own padding, which had no matching attribute at all. The hit test returned `null`, and `commit()` correctly no-opped on a null hit (as designed for genuinely invalid drops) — except this wasn't an invalid drop, it was a valid one the hit-test couldn't see.

**Fix:** `LayoutNodeRenderer.tsx`'s tab strip container itself now also carries `data-dock-tab-stack`/`data-dock-zone` (no index). `dock-drag-hit-test.ts` falls through to a `nearestTabIndex()` helper when the matched element has no explicit index — finding the closest tab button by X-distance and resolving the drop as a reorder at that position. A drop "near" the strip is never nothing again.

**Verification:** VERIFIED WITH REAL POINTER — reproduced the failure with real `left_click_drag`, root-caused via live `console.log` instrumentation of the actual `onPointerMove`/`commit()` call sequence (not guessed), fixed, then re-ran the identical real drag: `center.root.panelIds` order changed from `[preview, code, terminal, …]` to `[code, preview, terminal, …]`, confirmed both via `localStorage` state and a live screenshot.

---

## R2.1-D002 — Drag gesture invalidated by its own layout reflow (root cause of R2's unresolved short-drag finding)

**Severity:** P1
**Route/surface:** Studio, any drag while an edge zone (left/right/bottom) is empty
**State/layout:** Default "Studio" preset (left and bottom zones start empty).

**Problem:** Even after fixing D001, a short reorder attempt intermittently still failed, with the SECOND `pointermove` of the same gesture landing on a completely unrelated element (`<h1>Sochi Hotel Website</h1>`, in the Project Pulse panel) instead of anywhere near the tab strip the drag started over.

**Root cause:** `DockManager.tsx` rendered an empty zone's drop-invitation placeholder as a normal CSS Grid child, conditioned on `(hasLeft || dragState)`. The instant any drag starts, `dragState` becomes truthy — even for a drag that has nothing to do with the left zone — which flips the grid's `auto`-sized left column from 0px to a real width and reflows the ENTIRE center column rightward, mid-gesture. Every hit-test coordinate computed relative to the pre-drag layout (including the drag's own start position) was invalidated the instant the very first `pointermove` crossed the drag threshold and called `startDrag()`. This is the actual mechanism behind R2's "same-stack short drag was inconclusive" finding — it was never a tool-timing artifact, it was a real reflow bug, confirmed live by logging `elementFromPoint` at the exact failing coordinate mid-drag and finding it resolved to Project Pulse's heading instead of the tab strip.

**Fix:** Empty-zone drop placeholders now render as `position: absolute` overlays (`.emptyOverlayLeft/Right/Bottom`) pinned to their edge, layered on top of — never participating in the sizing of — the CSS Grid. Showing or hiding one during a drag can no longer move anything else.

**Verification:** VERIFIED WITH REAL POINTER — reproduced via instrumented live logging showing the exact coordinate/element mismatch, fixed, then successfully completed 3 different real-pointer drags afterward (same-stack reorder, cross-zone detach to an existing zone, cross-zone detach to a previously-EMPTY zone) with no further reflow-related misses.

---

## R2.1-D003 — Preview toolbar abbreviated too early

**Severity:** P2
**Route/surface:** Studio → Preview panel
**State/layout:** Preview docked at ~460px width (`compact` size class).

**Problem:** At 460px — a genuinely comfortable width — the viewport toggle buttons showed as single letters ("D T M") and the external-browser action shortened to "Внешний браузер", well before there was any real space pressure.

**Root cause:** `PreviewPanel.tsx`'s narrow-mode check matched both `'narrow'` (<360px) and `'compact'` (360–520px) size classes, conflating a genuinely tight width with one that still has plenty of room for full labels.

**Fix:** Restricted the abbreviation to `'narrow'` only.

**Verification:** VERIFIED LIVE — screenshotted before (abbreviated at 460px) and after (full "Desktop / Tablet / Mobile" labels at the same 460px) the fix.

---

## R2.1-D004 — Empty-zone drop placeholder undersized relative to its own hit area

**Severity:** P3
**Route/surface:** Any empty dock zone, during a drag
**State/layout:** Bottom zone empty, dragging any panel toward it.

**Problem:** The visible dashed placeholder card was only ~60px tall inside a 90px-tall drop region, leaving a mismatch between the affordance a user sees and the actual reliably-droppable area — a real drop close to the edge of the visible card could miss.

**Root cause:** `.emptyDropZone` used `min-height: 60px` with no explicit `height`, so it sized to content instead of filling its absolutely-positioned parent overlay.

**Fix:** Added explicit `width: 100%; height: 100%; box-sizing: border-box` plus a real background so the visible card now matches its actual hit area exactly.

**Verification:** VERIFIED LIVE — confirmed via a live mid-drag DOM inspection (dispatched real `PointerEvent`s, read the overlay's `getBoundingClientRect()` before and after).

---

## R2.1-D005 — Dense multi-panel compositions visually crowd Studio's fixed bands

**Severity:** P3 (disclosed, not fixed — a real trade-off, not a bug)
**Route/surface:** Studio, "Layout A" style composition (Code+Preview+… in center, Terminal+Chat split right, Tests bottom)
**State/layout:** All 4 zones populated simultaneously.

**Observation:** With Tests occupying a large bottom strip and Terminal+Chat splitting the right zone, StudioShell's own fixed Agent Flow / Flight Recorder bands (which live inside center, below the dock workspace, and are NOT themselves dockable) get visually compressed to only a couple of rows. This is an honest consequence of a user choosing a dense composition on a 1440×900 viewport, not a rendering defect — nothing is clipped, cut off, or unreadable, just tight. Not fixed this pass; flagged for awareness. A future pass could consider making Agent Flow/Flight Recorder collapsible or themselves dockable.

**Verification:** VERIFIED LIVE (observed, not remediated).

---

## Summary

| ID | Severity | Status |
|---|---|---|
| R2.1-D001 | P1 | Fixed, verified with real pointer |
| R2.1-D002 | P1 | Fixed, verified with real pointer |
| R2.1-D003 | P2 | Fixed, verified live |
| R2.1-D004 | P3 | Fixed, verified live |
| R2.1-D005 | P3 | Disclosed, not fixed (trade-off, not a defect) |

All P1/P2 findings from this pass are fixed. No P1/P2 findings were left open.
