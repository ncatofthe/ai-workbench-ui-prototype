# Gate I — Studio Shell Foundation (v1)

**Phase:** I-2 / I-3 — Final IA + Studio Shell Foundation
**Scope:** `Дизайн ai-workbench/web/**` only (sandbox prototype). Canonical
backend, Kernel, Gate F/G/H untouched — this document and its code changes
never left the frontend sandbox.
**Status:** Implementation complete — review required.

---

## 1. Old Component Inventory & Classification

Everything below is what existed going into this pass (UI-0 through UI-12,
one continuous session). Classified per the Gate I brief's own taxonomy.

### KEEP — reused as-is, no changes

| Component / module | Why |
|---|---|
| `styles/tokens.css` | Already matches the Gate I token spec (§11) value-for-value — surfaces, borders, text, accents (including `--color-accent-violet`, previously unused but already reserved), state colors, spacing 4/8/12/16/20/24/32, type scale floored at 11px. Nothing to add or change. |
| `app/layout/GlobalSidebar.tsx` (nav) | Canonical navigation (Проекты/Studio/Агенты/Навыки/Журнал/Настройки) already matches Gate I §1 exactly. No Dashboard/Runs/Approvals/Work Orders/etc. ever existed here. |
| `app/DensityProvider.tsx`, `density-context.ts`, `use-density.ts`, `DensitySwitcher.tsx` | The Focus/Studio/Control mechanism (`data-density` attribute + CSS, no JS layout branching) is exactly the "one shell, three modes" approach Gate I §3 asks for — only the CSS rules driven by it changed (see REWORK). |
| `components/ui/*` (Button, Badge, IconButton, Divider, Tooltip, Drawer, DevBadge) | Generic primitives, still fit. `Drawer` in particular — portal-based, focus-trapped, Escape-to-close — is exactly the "richer Control Room inspector" mechanism Gate I §3/§7 wants; reused unchanged for the Agent Inspector. |
| `services/WorkbenchDataSource.ts` + `mocks/currentDataSource.ts`/`MockWorkbenchDataSource.ts` + all `view-models/*.ts` + all `mocks/*.fixtures.ts` | The whole data-boundary abstraction Gate I §14 explicitly says to prefer reusing. Zero changes except the one additive `workLog` field (see below). |
| `domains/studio/agents/{agent-role,agent-status,agent-presentation,routing-reason}.ts`, `AgentInspector.tsx` | Role/Runtime/Provider/Model separation (Gate I §7's central rule) was already enforced here since UI-4 — directly reused by the new Agent Flow band and its Drawer. |
| `domains/studio/chat/{StudioChatPanel,ChatComposer,ChatMessage,useChatMessagesQuery,useSendMessageMutation,chat-target}.tsx/.ts` | Chat's data layer and message rendering are unchanged — only its container moved (see MOVE). One small CSS bug fixed in `ChatComposer.module.css` (see §4). |
| `domains/studio/workspace/{tests,diff}/*` (UI-10) | Tests and Diff tabs are untouched and still wired into Workspace. |
| `domains/studio/StudioPanelBridgeProvider.tsx` / `studio-panel-bridge-context.ts` / `use-studio-panel-bridge.ts` | Still structurally required — `ChatComposer`/`ChatMessage` call `useStudioPanelBridge()` unconditionally, so the provider must keep wrapping the shell even though Owner Inbox/Risks (its other historical consumers) aren't mounted right now. Kept as forward-compatible plumbing (Gate I §13's "extensible component contracts" pattern). |

### REWORK — kept the concept, changed the implementation

| Component | What changed | Why |
|---|---|---|
| `domains/studio/StudioShell.tsx` / `.module.css` | Full geometry rebuild: 3-column top row (Pulse \| Workspace \| Chat) → 2 full-width bands (Agent Flow, Flight Recorder) below, replacing the old 3-column-plus-one-bottom-strip grid. | Gate I §2's explicit layout diagram. |
| `domains/studio/ProjectPulse.tsx` / `.module.css` | Added an "Active Work" section (3–5 WorkItems, derived — see §3 below). Everything else (objective, phase, WorkItems/Acceptance aggregate, Owner attention, Pending decisions, Project blockers, Execution, Last activity) unchanged. | Gate I §6: "3–5 активных WorkItems" was the one genuinely missing field. |
| `domains/studio/workspace/workspace-tabs.ts` | Removed `chat` from `PRIMARY_WORKSPACE_TABS`; reordered to Preview/Код/Терминал/Тесты/Diff (was Chat/Code/Terminal/Preview/Tests/Diff); relabeled to Russian; default tab changed from `chat` to `preview`. `MORE_WORKSPACE_TABS` (Архитектура/Документация/Артефакты) unchanged. | Gate I §4: "Chat НЕ является Workspace tab." |
| `domains/studio/workspace/WorkspacePanel.tsx` | Removed the `chat` branch entirely. | Same. |
| `view-models/AgentActivityView.ts` | Added `AgentWorkLogView` type and an optional `workLog` field (`currentStep`, `recentActions`, `blocker`, `explanation`) + `'workLog'` to `OptionalAgentField`. | Gate I §8 ("Ход работы") needed a real, honest data shape — not literal chain-of-thought, a shallow operational summary. |
| `mocks/agentActivity.fixtures.ts` | Populated `workLog` for `sochi-backend` and `sochi-frontend` (both have genuinely known, narratively-consistent actions). Explicitly listed `'workLog'` in `unavailableFields` for `sochi-architect`, `sochi-qa`, and both `marketplace-bot` agents. | Every optional field must be honestly accounted for — see §5 (Truth Rules) below for why `sochi-qa` in particular stays fully unavailable. |
| `domains/studio/chat/ChatMessage.tsx` / `.module.css` | Removed the "Открыть решение" button (kept the "Нужно решение владельца." text). Removed the now-dead `.openDecision` CSS rule. | Its target (the Owner Inbox Decision Drawer) isn't mounted in this shell — a button with nowhere to go is a dead button (Gate I's explicit prohibition). |
| `[data-density]` CSS rules across `StudioShell.module.css` | Rewritten for the new geometry: Focus → `workspace chat` only; Control → taller Agent Flow/Flight Recorder bands + the `.extra` reveal already used by `AgentFlowBand`; Studio → compact Flight Recorder. | Gate I §3. |

### MOVE

| What | From | To |
|---|---|---|
| Chat (as a concept/position) | A `Workspace` tab (`WorkspacePanel.tsx`, alongside Code/Terminal/…) | Its own persistent `ChatRail` (new file), a sibling grid area to Workspace, not inside it. |
| Agent list (as a concept/position) | A sub-section inside the old `ControlRail` (narrow right-hand rail, alongside Owner Inbox/Review/Evidence/Risks/Assistant) | Its own full-width `AgentFlowBand` (new file) below the top row. |

### REMOVE — deleted, fully superseded, zero remaining callers (verified via grep before deletion)

| File | Superseded by |
|---|---|
| `domains/studio/ControlRail.tsx` / `.module.css` | Dissolved — its composition role no longer exists as a single rail; its children are individually classified below. |
| `domains/studio/TimelineShell.tsx` / `.module.css` | `domains/studio/FlightRecorderBand.tsx` / `.module.css` (same honest "Gate G" empty message, now with the real column shell). |

### FUTURE — untouched, still compiles, deliberately NOT mounted in this shell pass

These are real, working, previously-verified features (UI-5 through UI-9). Nothing was deleted or degraded; they're simply not part of "Studio Shell Foundation." Vite's build graph confirms they're correctly excluded from the shipped bundle (module count dropped 267 → 225) rather than dead-but-bundled weight.

- `domains/studio/owner-inbox/*` (OwnerInboxSection, OwnerDecisionDrawer, selectors, queries) — candidate for a Control Room "decisions" inspector.
- `domains/studio/review/*` (Review Queue, Evidence — sections, drawers, selectors, queries) — candidate for Control Room "review/evidence" inspectors (Gate I §3 names these explicitly as Control Room content).
- `domains/studio/risks/*` (Risks — section, drawer, selectors, queries) — candidate for a Control Room "risk" inspector (Gate I §3 names this explicitly too).
- `domains/studio/assistant/*` (Workbench Assistant — full Q&A engine, classifier, answer builder) — no natural home in the new top-level shell yet; likely re-enters as a Control Room panel or a dedicated affordance off Project Pulse.
- `domains/studio/agents/AgentFlowSection.tsx`, `AgentCard.tsx` — the old narrow-rail agent list/card. Superseded by `AgentFlowBand`/`AgentFlowCard` for the primary shell, but kept intact as a possible compact-rail variant if a future Control Room inspector wants a narrower agent list.
- `domains/studio/RailSection.tsx` — the generic collapsible-disclosure wrapper built for the old Control Rail. Still useful the moment any of the above gets a real Control Room home.
- `services/WorkbenchDataSource.ts` methods `listProjectOwnerInboxItems`/`resolveOwnerInboxItem`/`listProjectEvidence`/`listProjectReviewItems`/`resolveReviewItem`/`listProjectRisks` — untouched, still real, still mock-backed. Nothing here needs rebuilding when these surfaces return; only new UI needs to be mounted.

---

## 2. New Information Architecture

Unchanged from what already existed — Gate I §1 confirmed the existing
canonical nav was already correct:

```
Проекты · Studio · Агенты · Навыки · Журнал · Настройки
```

No Dashboard/Runs/Approvals/Work Orders/Development Office/Product
Office/Agent Runtime/New Task legacy concepts exist anywhere in this
codebase to begin with — nothing to remove there.

## 3. Layout Geometry

```
┌──────────────────────────────────────────────────────────────────┐
│ TOP BAR                                                           │
├──────┬─────────────┬───────────────────────────────┬──────────────┤
│      │ PROJECT     │ WORKSPACE                      │ CHAT         │
│ NAV  │ PULSE       │ Preview · Код · Терминал ·      │ (resizable,  │
│(Global│(280–300px) │ Тесты · Diff · More            │ collapsible, │
│Sidebar)            │                                 │ 340–531px*)  │
├──────┴─────────────┴───────────────────────────────┴──────────────┤
│ AGENT FLOW (full width, horizontal cards)                          │
├──────────────────────────────────────────────────────────────────┤
│ FLIGHT RECORDER (full width, columnar: time/actor/event/target/    │
│ result)                                                             │
└──────────────────────────────────────────────────────────────────┘
```
\* 380px default, drag or arrow-key resizable down to 340px, up to 45%
of the Studio Shell's own content width (not the full monitor width —
measured against `[data-studio-shell]`, which excludes the global nav
and outer chrome). Collapses to a 44px strip.

NAV is the pre-existing `GlobalSidebar`, one level up in `AppShell` —
intentionally not duplicated inside `StudioShell`.

### Density mode mechanics

All three modes are the same component tree; only `StudioShell.module.css`
rules keyed off the ancestor `data-density` attribute change, and only
`AgentFlowBand`'s `.extra` line (Control-only) and `Project Pulse`
sections use any CSS-conditional content. No component ever unmounts on a
density switch, which is what makes state survive the switch (verified
live: set Chat to wide mode → Focus → Studio, width stayed at 45%).

- **Focus** — grid collapses to `workspace | chat`. Pulse, Agent Flow,
  Flight Recorder hidden. TopBar's owner-attention indicator (unchanged
  from UI-5/UI-6/UI-7) is the one thing that stays visible regardless —
  verified live with a pending blocking decision.
- **Studio** (default) — full geometry, Flight Recorder band height
  reduced to 96px ("compact Activity").
- **Control** — Agent Flow band grows to 240px and reveals its `.extra`
  line (Attempt #); Flight Recorder grows to 180px. No new panels are
  added — same components, more of their own already-defined detail.

## 4. Component Tree (new/changed only)

```
StudioShell
├── ProjectPulse                      (reworked: +Active Work section)
├── Workspace
│   ├── WorkspaceTabs                 (unchanged component; new tab config)
│   └── WorkspacePanel                (chat branch removed)
│       ├── TestsPanel / DiffPanel    (UI-10, unchanged)
│       └── RoutePlaceholder          (Preview/Код/Терминал/…)
├── ChatRail                          (NEW — resizable/collapsible container)
│   └── StudioChatPanel               (UI-5, unchanged) → ChatComposer (1 CSS fix)
├── AgentFlowBand                     (NEW — full-width, replaces AgentFlowSection)
│   └── AgentFlowCard                 (NEW) → Drawer → AgentInspectorContent (UI-4, unchanged)
└── FlightRecorderBand                (NEW — replaces TimelineShell)
```

## 5. Design Tokens

No changes — see §1 KEEP. Full current token set lives in
`src/styles/tokens.css` and matches Gate I §11 exactly, including the
previously-unused `--color-accent-violet`.

## 6. Responsive Behavior

Verified live at both required breakpoints (see §12 below for the full
matrix). At 1920×1080 everything fits with generous margin. At 1440×900
— the tighter of the two — a real bug was found and fixed: `ChatComposer`
was built when Chat lived in a wide Workspace-tab panel, and its
`<textarea>`'s implicit flex `min-width: auto` (a well-known CSS
gotcha — flex/grid items don't shrink below their content's min-content
size by default) let the composer row grow past its 380px rail and push
the Send button off the edge of the viewport. Fixed with two explicit
`min-width: 0` rules (`.textarea` and `.composer`) — verified the button
is now fully on-screen with intact text at 1440px, and the composer
correctly wraps to a taller `<textarea>` instead.

Pulse stays 280–300px, Chat stays 340px minimum. Per Gate I §12, Pulse/
Chat collapsing at narrower-than-1440 widths is allowed but not yet
built — see §9 Next Integration Requirements.

## 7. Future-Ready Slots

Per Gate I §13, no fake pages/buttons were added for any of:
OpenCode, OpenHands, new providers/models, Skills/MCP, Model economics,
Browser Operator, Freelance/Company domain, Finance, Self-development,
Remote workers. The extensibility that exists today is entirely at the
data-contract level (`WorkbenchDataSource`, `AgentActivityView`'s
Role≠Runtime≠Provider≠Model separation, `EvidenceView`'s status/freshness
independence) — none of it required new navigation entries or dead
controls.

## 8. Known Mock-Only Elements

Everything in this prototype is mock-only — see the repository's own
[README.md](../../README.md) §3 for the full, honest accounting (no real
backend, no network calls, in-memory state that resets on reload). Gate
I added exactly one new mock-only data shape: `AgentActivityView.workLog`
(populated for 2 of 6 agent fixtures, explicitly unavailable for the
other 4 — see §1 REWORK table).

## 9. Next Integration Requirements (for I-4 / I-5)

- **Component Contracts (I-4):** formalize prop contracts for `ChatRail`,
  `AgentFlowBand`, `FlightRecorderBand` as reusable, documented
  interfaces — right now they're concrete, not yet abstracted for a real
  API-backed implementation to slot behind.
- **API Projection Contract (I-5):** none of this pass touched
  `WorkbenchDataSource`'s shape — the same interface that already existed
  is what a real adapter would implement.
- Re-home Owner Inbox / Review Queue / Evidence / Risks / Workbench
  Assistant as Control Room inspectors (their code is intact and FUTURE-
  classified above, not rebuilt from scratch when that day comes).
- Sub-1440px responsive collapse behavior for Pulse/Chat (Gate I §12
  allows it, not yet implemented).
- Real drag-resize touch/pointer support (current implementation uses
  `mousedown`/`mousemove`, which excludes touch — desktop-only is
  consistent with Gate I §12's primary/secondary targets being 1920/1440
  desktop widths, but worth flagging).

---

## 10. Validation

```
tsc -b && vite build   → 0 errors (225 modules)
oxlint                 → 0 errors, 0 warnings
```

Browser-verified at 1920×1080 and 1440×900: no horizontal overflow beyond
a pre-existing, viewport-width-independent ~2px shell artifact (confirmed
unrelated to this rework — same constant delta at both widths); no text
overlap; Workspace remains the widest, most prominent zone; Chat usable
and fully on-screen at both widths (after the composer fix); Project
Pulse readable; Focus/Studio/Control switches preserve Chat width/
collapsed state and Workspace's active tab (verified — no component
unmounts on a density change).

One real layout bug was found and fixed during verification, independent
of the responsive fix above: `AgentFlowBand`'s and `FlightRecorderBand`'s
root `.band` elements didn't inherit their CSS Grid row's height (missing
`height: 100%` on a child of a grid item with content taller than the
row), so richly-populated Agent Flow cards pushed the Flight Recorder
band down and the two visually overlapped. Fixed by giving both bands
(and `ChatRail`'s root) an explicit `height: 100%; min-height: 0; box-
sizing: border-box`.
