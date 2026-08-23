# Gate I — Post-Pilot UI Dogfood Backlog

Non-blocking UI refinement items, deliberately deferred out of the Pilot-safety scope (Minimal Pilot UI Closure R1). Every item here was either already known from prior qualification passes (R1/R2/R2.1) or observed in passing during this closure's rehearsal — none of them prevent, corrupt, or misrepresent a real Pilot workflow. **Why each is non-blocking is stated explicitly**, not just its description, per this doc's own requirement.

---

## Typography

- **General visual pass incomplete.** R2.1 covered Studio/Settings/Light-theme screenshots opportunistically, not the full 15-surface sweep the R2.1 brief originally listed (Projects cards, Agent rows, tables, empty states individually). *Not Pilot-blocking:* every surface checked so far reads correctly; nothing found is illegible or broken, only "not yet exhaustively reviewed."

## Spacing / Rhythm

- **No dedicated rhythm audit.** Same status as typography — reviewed opportunistically, not systematically. *Not Pilot-blocking:* no reported or observed defect, just unconfirmed completeness.

## Empty-State Polish

- **Terminal/Code/Preview/Diff "unavailable" notices could read more deliberately** (per R2.1's own §12 ask, not acted on beyond the short-height padding fix already shipped). *Not Pilot-blocking:* every unavailable state is already honest (states clearly why, never fakes success) — this is a presentation-polish item, not a truth-boundary problem.

## Panel-Opacity UX

- **Opacity sliders in Settings → Interface are functional but plain** (3 raw range inputs). *Not Pilot-blocking:* the feature works correctly (verified in R2.1: real surface-alpha blending, text stays legible, per-panel minimum floors enforced) — only the control's presentation is unrefined.

## Docking Animation Polish

- **Drop transition/ghost/gutter styling is functional, not exhaustively art-directed.** *Not Pilot-blocking:* real pointer verification (R2.1) confirmed correct behavior — reorder, split, detach, resize, persistence all work; only the motion "feel" is unrefined beyond the baseline restrained fade already shipped.

## Advanced Tab Affordances

- **No drag handle iconography, no "dirty"/unsaved marker infrastructure** (no current surface has a real unsaved-state concept to mark). *Not Pilot-blocking:* tabs are fully functional (activate, reorder, detach) via both pointer and keyboard.

## Exhaustive Density Review

- **Focus/Studio/Control Room were not re-verified against the NEW responsive/drag code specifically this pass** (R2.1 §22, R1 §15 both marked "requires owner manual check"). *Not Pilot-blocking:* density logic itself was not touched by any R2/R2.1/R1-closure code change; only new panels/drag code were added, which are density-agnostic.

## Accessibility Polish (non-blocking items only)

- **Keyboard split-creation** (creating a NEW split via keyboard, as opposed to moving between existing zones/tabs, which already works) is not implemented — drag is the primary path for that one operation. *Not Pilot-blocking:* every other keyboard path works (tab switch, zone move, resize, lock, Escape-cancel); this is a single missing keyboard shortcut for an advanced composition action, not a barrier to using the product.
- **A full screen-reader pass was never claimed or performed** — no WCAG certification exists or is claimed anywhere in this project's documentation. *Not Pilot-blocking for an internal Pilot*, but should be revisited before any broader accessibility claim is made externally.

## Remaining Visual P3 Findings

- **`ResizeObserver` loop console warnings were not explicitly checked for** (R1-closure §9/§29). *Not Pilot-blocking on its own* — no crash or functional symptom was observed in the live rehearsal — but worth a dedicated console-only pass early in dogfooding.
- **TopBar's owner-attention text can wrap awkwardly against the "LOCAL / метрики недоступны" indicator at 1280×800** (observed during the R1-closure responsive check). *Not Pilot-blocking:* both pieces of text remain fully readable, nothing overlaps or is clipped — purely a wrapping aesthetics item.
- **Layout A/B/C/D-style compositions (R2.1 §17) visually crowd StudioShell's fixed Agent Flow / Flight Recorder bands** when 4 dock zones are all populated at once (R2.1-D005, already logged in `GATE_I_UX_DEFECT_REGISTER_R2_1.md`). *Not Pilot-blocking:* nothing is clipped or unreadable, just tight — a real trade-off of user-composed density, not a defect.

---

## Self-Development Handoff Note

After the first successful Pilot, this backlog is intended to become the seed of an **AI Workbench SELF_DEVELOPMENT dogfood project**, run against a *candidate clone* of the Workbench itself — not applied directly to the stable instance.

**Concept (documentation only — not implemented in this pass):**

```
Stable Workbench
  → create a candidate clone
  → implement UI improvements from this backlog against the clone
  → run tests against the clone
  → Browser QA against the clone
  → Design QA against the clone
  → owner review of the clone
  → promote the clone to stable, or reject and discard it
```

The stable, Pilot-facing Workbench instance must never directly self-mutate — every change in this backlog, once dogfooding begins, flows through a disposable candidate that only replaces the stable instance after passing the same real verification standard this closure pass used (real pointer/browser verification, not simulation; honest states, never fake success; typecheck/lint/build/tests all clean). This section records intent only; no self-development tooling, candidate-clone infrastructure, or promotion workflow exists yet.
