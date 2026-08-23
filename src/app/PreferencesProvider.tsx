import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { PREFERENCES_STORAGE_KEY, PreferencesContext, readInitialPreferences } from './preferences-context';
import type {
  AccentId,
  BackgroundState,
  EditorPreferencesState,
  MotionMode,
  PersistedPreferences,
  SavedLayoutEntry,
} from './preferences-context';
import type { ThemeMode } from '../contracts/preferences';
import type { DockLayoutStateV2, DockablePanelId } from '../contracts/dock';

/**
 * Gate I Dense Product Completion, Part T. `background.imageDataUrl` is
 * deliberately kept in a SEPARATE `useState`, never merged into the
 * persisted object written to localStorage: a user-selected local image
 * is read client-side via `FileReader` into a data URL, which can be
 * several MB as base64 — persisting that would risk silently exceeding
 * localStorage's ~5-10MB origin quota (breaking every other view
 * preference sharing that quota) for a purely cosmetic, easily-reselected
 * setting. The numeric background controls (opacity/blur/dim/saturation)
 * DO persist normally. This is a disclosed scope choice, not an
 * oversight — see docs/ui/GATE_I_DENSE_PRODUCT_COMPLETION_ADMIN_RESOURCES_v1.md §13.
 */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedPreferences>(readInitialPreferences);
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Storage unavailable (private mode, quota) — preferences simply don't persist this session.
    }
  }, [persisted]);

  const value = useMemo(
    () => ({
      theme: persisted.theme,
      accent: persisted.accent,
      motion: persisted.motion,
      background: { ...persisted.background, imageDataUrl },
      editor: persisted.editor,
      savedLayouts: persisted.savedLayouts,
      panelSurfaceOpacity: persisted.panelSurfaceOpacity,
      setTheme: (theme: ThemeMode) => setPersisted((current) => ({ ...current, theme })),
      setAccent: (accent: AccentId) => setPersisted((current) => ({ ...current, accent })),
      setMotion: (motion: MotionMode) => setPersisted((current) => ({ ...current, motion })),
      setBackgroundImage: (dataUrl: string | undefined) => setImageDataUrl(dataUrl),
      setBackgroundSetting: <K extends keyof Omit<BackgroundState, 'imageDataUrl'>>(key: K, val: BackgroundState[K]) =>
        setPersisted((current) => ({ ...current, background: { ...current.background, [key]: val } })),
      setEditorSetting: <K extends keyof EditorPreferencesState>(key: K, val: EditorPreferencesState[K]) =>
        setPersisted((current) => ({ ...current, editor: { ...current.editor, [key]: val } })),
      saveLayout: (label: string, layout: DockLayoutStateV2) =>
        setPersisted((current) => {
          const entry: SavedLayoutEntry = { id: crypto.randomUUID(), label, layout, savedAt: new Date().toISOString() };
          return { ...current, savedLayouts: [...current.savedLayouts, entry] };
        }),
      deleteLayout: (id: string) =>
        setPersisted((current) => ({ ...current, savedLayouts: current.savedLayouts.filter((entry) => entry.id !== id) })),
      setPanelOpacity: (panelId: DockablePanelId, val: number | null) =>
        setPersisted((current) => {
          const next = { ...current.panelSurfaceOpacity };
          if (val === null) delete next[panelId];
          else next[panelId] = Math.min(1, Math.max(0.2, val));
          return { ...current, panelSurfaceOpacity: next };
        }),
    }),
    [persisted, imageDataUrl],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
