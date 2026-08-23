import { createContext } from 'react';
import type { ThemeMode } from '../contracts/preferences';
import type { DockLayoutStateV2, DockablePanelId } from '../contracts/dock';

/**
 * Gate I Dense Product Completion, Part T. View preferences — theme/
 * accent/background/motion/editor/panel-opacity — same "frontend view
 * state, never canonical truth" boundary `density-context.ts` already
 * established, same read-once/write-on-change localStorage pattern.
 * Split from the provider/hook so each file stays one Fast Refresh
 * boundary, exactly like density-context.ts/DensityProvider.tsx/
 * use-density.ts.
 */
export type AccentId = 'cyan' | 'violet';

/**
 * Interaction & UX Systems Remediation §11 — replaces the old boolean
 * `reducedMotion` toggle with a real 4-way preference. `system` defers
 * to the OS `prefers-reduced-motion` media query; the other three are
 * an explicit in-app override, same relationship theme's `system` value
 * has to `prefers-color-scheme`. `minimal` is the effective equivalent
 * of the old `reducedMotion: true` — see AppShell.tsx for how this
 * resolves to the actual `data-reduced-motion` DOM attribute CSS reads.
 */
export type MotionMode = 'full' | 'moderate' | 'minimal' | 'system';

export interface BackgroundState {
  /** Session-only — see PreferencesProvider.tsx's header. Never read from or written to localStorage. */
  readonly imageDataUrl?: string;
  readonly opacity: number;
  readonly blur: number;
  readonly dim: number;
  readonly saturation: number;
}

export interface EditorPreferencesState {
  readonly fontSize: number;
  readonly tabSize: number;
  readonly wordWrap: boolean;
}

export interface SavedLayoutEntry {
  readonly id: string;
  readonly label: string;
  readonly layout: DockLayoutStateV2;
  readonly savedAt: string;
}

/**
 * Interaction & UX Systems Remediation §8 — per-panel SURFACE alpha
 * override, never the DOM `opacity` property (which would fade the
 * panel's own text/content too, not just its background — explicitly
 * forbidden by the remediation brief). Absence of an entry for a given
 * `DockablePanelId` means "inherit the default" — see
 * PANEL_METADATA[id].minimumOpacity in dock-panels.ts for the honest
 * legibility floor a handful of panels enforce.
 */
export type PanelSurfaceOpacityState = Readonly<Partial<Record<DockablePanelId, number>>>;

/** The subset that actually persists to localStorage — deliberately excludes `background.imageDataUrl`. */
export interface PersistedPreferences {
  readonly theme: ThemeMode;
  readonly accent: AccentId;
  readonly motion: MotionMode;
  readonly background: Omit<BackgroundState, 'imageDataUrl'>;
  readonly editor: EditorPreferencesState;
  readonly savedLayouts: readonly SavedLayoutEntry[];
  readonly panelSurfaceOpacity: PanelSurfaceOpacityState;
}

export const PREFERENCES_STORAGE_KEY = 'ai-workbench:preferences-v1';

export const DEFAULT_PREFERENCES: PersistedPreferences = {
  theme: 'graphite',
  accent: 'cyan',
  motion: 'system',
  background: { opacity: 0, blur: 12, dim: 0.5, saturation: 1 },
  editor: { fontSize: 13, tabSize: 2, wordWrap: true },
  savedLayouts: [],
  panelSurfaceOpacity: {},
};

const THEME_VALUES: readonly ThemeMode[] = ['graphite', 'midnight', 'carbon', 'light', 'system'];
const MOTION_VALUES: readonly MotionMode[] = ['full', 'moderate', 'minimal', 'system'];

function isTheme(value: unknown): value is ThemeMode {
  return typeof value === 'string' && (THEME_VALUES as readonly string[]).includes(value);
}

function isAccent(value: unknown): value is AccentId {
  return value === 'cyan' || value === 'violet';
}

function isMotion(value: unknown): value is MotionMode {
  return typeof value === 'string' && (MOTION_VALUES as readonly string[]).includes(value);
}

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

function readPanelSurfaceOpacity(value: unknown): PanelSurfaceOpacityState {
  if (typeof value !== 'object' || value === null) return {};
  const out: Record<string, number> = {};
  for (const [panelId, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw === 'number' && Number.isFinite(raw)) out[panelId] = Math.min(1, Math.max(0.2, raw));
  }
  return out;
}

/** Migrates the pre-§11 `{ reducedMotion: boolean }` shape into `MotionMode` so an existing user's choice survives the upgrade — never silently reset to a louder default. */
function migrateMotion(parsed: { motion?: unknown; reducedMotion?: unknown }): MotionMode {
  if (isMotion(parsed.motion)) return parsed.motion;
  if (typeof parsed.reducedMotion === 'boolean') return parsed.reducedMotion ? 'minimal' : 'system';
  return DEFAULT_PREFERENCES.motion;
}

export function readInitialPreferences(): PersistedPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<PersistedPreferences> & { reducedMotion?: unknown };
    const bg: Partial<PersistedPreferences['background']> = parsed.background ?? {};
    const editor: Partial<PersistedPreferences['editor']> = parsed.editor ?? {};
    return {
      theme: isTheme(parsed.theme) ? parsed.theme : DEFAULT_PREFERENCES.theme,
      accent: isAccent(parsed.accent) ? parsed.accent : DEFAULT_PREFERENCES.accent,
      motion: migrateMotion(parsed),
      background: {
        opacity: clamp(bg.opacity, 0, 1, DEFAULT_PREFERENCES.background.opacity),
        blur: clamp(bg.blur, 0, 32, DEFAULT_PREFERENCES.background.blur),
        dim: clamp(bg.dim, 0, 1, DEFAULT_PREFERENCES.background.dim),
        saturation: clamp(bg.saturation, 0, 2, DEFAULT_PREFERENCES.background.saturation),
      },
      editor: {
        fontSize: clamp(editor.fontSize, 11, 20, DEFAULT_PREFERENCES.editor.fontSize),
        tabSize: clamp(editor.tabSize, 1, 8, DEFAULT_PREFERENCES.editor.tabSize),
        wordWrap: typeof editor.wordWrap === 'boolean' ? editor.wordWrap : DEFAULT_PREFERENCES.editor.wordWrap,
      },
      savedLayouts: Array.isArray(parsed.savedLayouts) ? parsed.savedLayouts : DEFAULT_PREFERENCES.savedLayouts,
      panelSurfaceOpacity: readPanelSurfaceOpacity(parsed.panelSurfaceOpacity),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export interface PreferencesContextValue {
  readonly theme: ThemeMode;
  readonly accent: AccentId;
  readonly motion: MotionMode;
  readonly background: BackgroundState;
  readonly editor: EditorPreferencesState;
  readonly savedLayouts: readonly SavedLayoutEntry[];
  readonly panelSurfaceOpacity: PanelSurfaceOpacityState;
  setTheme(theme: ThemeMode): void;
  setAccent(accent: AccentId): void;
  setMotion(motion: MotionMode): void;
  setBackgroundImage(dataUrl: string | undefined): void;
  setBackgroundSetting<K extends keyof Omit<BackgroundState, 'imageDataUrl'>>(key: K, value: BackgroundState[K]): void;
  setEditorSetting<K extends keyof EditorPreferencesState>(key: K, value: EditorPreferencesState[K]): void;
  saveLayout(label: string, layout: DockLayoutStateV2): void;
  deleteLayout(id: string): void;
  /** `value: null` clears the override (panel goes back to inheriting the default). */
  setPanelOpacity(panelId: DockablePanelId, value: number | null): void;
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null);
