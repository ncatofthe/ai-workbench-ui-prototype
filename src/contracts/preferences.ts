/**
 * Customization Contract (Gate I UI Architecture Contract Block, Part
 * I; wired for real in Gate I Dense Product Completion, Part T-U-V-W-X).
 *
 * `WorkbenchPreferences` are VIEW PREFERENCES — how the shell looks and
 * is arranged for one user, never canonical project/domain truth. This
 * mirrors exactly the same boundary `contracts/dock.ts` draws for layout
 * state. `theme`/`accent`/`density`/`reducedMotion`/`editor` and
 * `background`'s numeric fields (opacity/blur/dim/saturation) are now
 * real, backed by `app/PreferencesProvider.tsx` (localStorage key
 * `ai-workbench:preferences-v1`). `background.imageUrl` is deliberately
 * NOT persisted — a user-selected local image is read as a data URL and
 * kept in-memory only for this session (see PreferencesProvider.tsx's
 * own header for why), so this field is always absent immediately after
 * a reload even though the rest of `background` survives one.
 * `activeLayoutId`/`savedLayouts`/`workspaceProfiles` are real too — see
 * `domains/app/dock/dock-presets.ts` and `SavedLayoutsSection.tsx`.
 */
import type { DockLayoutStateV2 } from './dock';
import type { Density } from '../app/density-context';

/** Graphite/Midnight/Carbon are dark variants; Light is a real light theme; System follows the OS. */
export type ThemeMode = 'graphite' | 'midnight' | 'carbon' | 'light' | 'system';

export interface WorkbenchTheme {
  readonly mode: ThemeMode;
  readonly accent?: 'cyan' | 'violet';
}

export interface WorkbenchBackground {
  /** Session-only — never persisted, see file header. */
  readonly imageUrl?: string;
  readonly opacity?: number;
  readonly blur?: number;
  readonly dim?: number;
  readonly saturation?: number;
}

export interface WorkspaceProfile {
  readonly id: string;
  readonly label: string;
  readonly layoutId: string;
}

export interface EditorPreferences {
  readonly fontSize?: number;
  readonly tabSize?: number;
  readonly wordWrap?: boolean;
}

export interface WorkbenchPreferences {
  readonly theme: WorkbenchTheme;
  readonly background?: WorkbenchBackground;
  /** The one field with a real implementation today — see app/DensityProvider.tsx. */
  readonly density: Density;
  readonly reducedMotion?: boolean;
  readonly activeLayoutId?: DockLayoutStateV2['id'];
  readonly savedLayouts?: readonly DockLayoutStateV2[];
  readonly workspaceProfiles?: readonly WorkspaceProfile[];
  readonly editor?: EditorPreferences;
}
