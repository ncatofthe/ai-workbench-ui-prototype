import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PREFERENCES, PREFERENCES_STORAGE_KEY, readInitialPreferences } from './preferences-context';

function stubLocalStorage(value: string | null) {
  const store: Record<string, string> = value !== null ? { [PREFERENCES_STORAGE_KEY]: value } : {};
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, val: string) => {
        store[key] = val;
      },
    },
  });
}

describe('readInitialPreferences', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns defaults when nothing is persisted yet', () => {
    stubLocalStorage(null);
    expect(readInitialPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('falls back to defaults on malformed JSON without throwing', () => {
    stubLocalStorage('{not valid json');
    expect(readInitialPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('migrates the pre-§11 boolean reducedMotion into MotionMode, never silently resetting an explicit choice', () => {
    stubLocalStorage(JSON.stringify({ reducedMotion: true }));
    expect(readInitialPreferences().motion).toBe('minimal');

    stubLocalStorage(JSON.stringify({ reducedMotion: false }));
    expect(readInitialPreferences().motion).toBe('system');
  });

  it('prefers an already-real `motion` field over the legacy boolean if somehow both are present', () => {
    stubLocalStorage(JSON.stringify({ motion: 'full', reducedMotion: true }));
    expect(readInitialPreferences().motion).toBe('full');
  });

  it('rejects an invalid motion value and falls back to the default rather than crashing', () => {
    stubLocalStorage(JSON.stringify({ motion: 'ludicrous-speed' }));
    expect(readInitialPreferences().motion).toBe(DEFAULT_PREFERENCES.motion);
  });

  it('clamps panelSurfaceOpacity entries into [0.2, 1] and drops non-numeric ones', () => {
    stubLocalStorage(JSON.stringify({ panelSurfaceOpacity: { chat: 0.05, assistant: 1.5, tests: 0.6, terminal: 'not-a-number' } }));
    const prefs = readInitialPreferences();
    expect(prefs.panelSurfaceOpacity.chat).toBeCloseTo(0.2);
    expect(prefs.panelSurfaceOpacity.assistant).toBeCloseTo(1);
    expect(prefs.panelSurfaceOpacity.tests).toBeCloseTo(0.6);
    expect(prefs.panelSurfaceOpacity.terminal).toBeUndefined();
  });

  it('never accepts a theme value outside the known set', () => {
    stubLocalStorage(JSON.stringify({ theme: 'neon-hacker-green' }));
    expect(readInitialPreferences().theme).toBe(DEFAULT_PREFERENCES.theme);
  });
});
