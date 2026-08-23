import type { DockZoneId, DockablePanelId } from './dock';

/**
 * Per-panel dock metadata (Gate I §Part H) — separate from the RENDER
 * registry (domains/app/panel-registry.tsx), which decides what actually
 * mounts. This file can describe every `DockablePanelId`, including ones
 * with no renderer yet — "the registry may know about future-compatible
 * panel metadata while navigation remains unavailable" (§Part H). Whether
 * a panel is *actually* dockable today is `panel-registry.tsx`'s
 * question, not this file's — see `RENDERABLE_PANEL_IDS` there.
 *
 * Interaction & UX Systems Remediation R2: `allowedZones` now includes
 * `'center'` for every panel — the owner-confirmed R1 defect was
 * precisely that Studio's real work surfaces (Code/Terminal/Preview/
 * Tests/Diff) could not be freely composed like a real IDE. There is no
 * remaining zone restriction on any panel; a user can dock any panel
 * anywhere, matching "compose the workspace like VS Code."
 */
export interface DockablePanelDescriptor {
  readonly id: DockablePanelId;
  readonly title: string;
  readonly allowedZones: readonly DockZoneId[];
  readonly defaultZone: DockZoneId;
  readonly minimumSize: number;
  readonly preferredSize: number;
  readonly canCollapse: boolean;
  readonly canMaximize: boolean;
  readonly canHide: boolean;
  /**
   * 'mandatory-elsewhere' means: hiding/moving/collapsing this panel is
   * always safe because the one thing that must never be hidden (a
   * blocking Owner decision) is guaranteed visible through
   * OwnerAttentionIndicator in GlobalTopBar instead — see
   * contracts/surface-catalog.ts's `owner-attention-indicator` entry.
   * No panel in this registry is itself `'mandatory'` — none of them are
   * the sole carrier of a must-survive signal.
   */
  readonly criticality: 'normal' | 'mandatory-elsewhere';
  /** Only 'global' exists today — a future per-project layout is a real, named possibility (see contracts/preferences.ts), not built here. */
  readonly persistenceScope: 'global';
  /**
   * Interaction & UX Systems Remediation §8 — the lowest surface alpha
   * this panel's opacity control will accept, regardless of what the
   * user drags the slider to. Applies to panels whose content is
   * legibility-critical when read against an arbitrary background image
   * (code, terminal output, evidence, financial figures) — see the
   * remediation brief's explicit list. Panels without that concern (Chat,
   * Workbench Assistant) allow the full 0.2–1 range.
   */
  readonly minimumOpacity: number;
}

const ALL_ZONES: readonly DockZoneId[] = ['left', 'right', 'bottom', 'center'];

export const PANEL_METADATA: Readonly<Record<DockablePanelId, DockablePanelDescriptor>> = {
  chat: {
    id: 'chat',
    title: 'Chat',
    allowedZones: ALL_ZONES,
    defaultZone: 'right',
    minimumSize: 340,
    preferredSize: 380,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'mandatory-elsewhere',
    persistenceScope: 'global',
    minimumOpacity: 0.35,
  },
  assistant: {
    id: 'assistant',
    title: 'Workbench Assistant',
    allowedZones: ALL_ZONES,
    defaultZone: 'right',
    minimumSize: 320,
    preferredSize: 380,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.35,
  },
  'owner-inbox': {
    id: 'owner-inbox',
    title: 'Owner Inbox',
    allowedZones: ALL_ZONES,
    defaultZone: 'right',
    minimumSize: 320,
    preferredSize: 380,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'mandatory-elsewhere',
    persistenceScope: 'global',
    minimumOpacity: 0.6,
  },
  'review-queue': {
    id: 'review-queue',
    title: 'Review Queue',
    allowedZones: ALL_ZONES,
    defaultZone: 'right',
    minimumSize: 320,
    preferredSize: 380,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.5,
  },
  evidence: {
    id: 'evidence',
    title: 'Evidence',
    allowedZones: ALL_ZONES,
    defaultZone: 'right',
    minimumSize: 320,
    preferredSize: 360,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.85,
  },
  risks: {
    id: 'risks',
    title: 'Risks',
    allowedZones: ALL_ZONES,
    defaultZone: 'right',
    minimumSize: 320,
    preferredSize: 360,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.5,
  },
  terminal: {
    id: 'terminal',
    title: 'Терминал',
    allowedZones: ALL_ZONES,
    defaultZone: 'center',
    minimumSize: 200,
    preferredSize: 280,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.85,
  },
  tests: {
    id: 'tests',
    title: 'Тесты',
    allowedZones: ALL_ZONES,
    defaultZone: 'center',
    minimumSize: 200,
    preferredSize: 280,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.6,
  },
  diff: {
    id: 'diff',
    title: 'Diff',
    allowedZones: ALL_ZONES,
    defaultZone: 'center',
    minimumSize: 200,
    preferredSize: 280,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.6,
  },
  code: {
    id: 'code',
    title: 'Код',
    allowedZones: ALL_ZONES,
    defaultZone: 'center',
    minimumSize: 260,
    preferredSize: 420,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.85,
  },
  preview: {
    id: 'preview',
    title: 'Preview',
    allowedZones: ALL_ZONES,
    defaultZone: 'center',
    minimumSize: 260,
    preferredSize: 420,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.5,
  },
  architecture: {
    id: 'architecture',
    title: 'Архитектура',
    allowedZones: ALL_ZONES,
    defaultZone: 'center',
    minimumSize: 220,
    preferredSize: 320,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.5,
  },
  docs: {
    id: 'docs',
    title: 'Документация',
    allowedZones: ALL_ZONES,
    defaultZone: 'center',
    minimumSize: 220,
    preferredSize: 320,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.5,
  },
  artifacts: {
    id: 'artifacts',
    title: 'Артефакты',
    allowedZones: ALL_ZONES,
    defaultZone: 'center',
    minimumSize: 220,
    preferredSize: 320,
    canCollapse: true,
    canMaximize: true,
    canHide: true,
    criticality: 'normal',
    persistenceScope: 'global',
    minimumOpacity: 0.5,
  },
};
