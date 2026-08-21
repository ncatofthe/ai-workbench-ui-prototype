import { createContext } from 'react';

/**
 * Focus / Studio / Control Room are progressive-disclosure views of the
 * same AppShell, not separate applications. This is purely a frontend view
 * preference — it never represents backend/project truth.
 *
 * Split from the provider/hook (DensityProvider.tsx, use-density.ts) so
 * each file exports exactly one thing and stays a clean Fast Refresh
 * boundary — see oxlint's react/only-export-components.
 */
export type Density = 'focus' | 'studio' | 'control';

export const DENSITY_STORAGE_KEY = 'ai-workbench.density';
export const DEFAULT_DENSITY: Density = 'studio';

export function isDensity(value: string | null): value is Density {
  return value === 'focus' || value === 'studio' || value === 'control';
}

export function readInitialDensity(): Density {
  if (typeof window === 'undefined') return DEFAULT_DENSITY;
  const stored = window.localStorage.getItem(DENSITY_STORAGE_KEY);
  return isDensity(stored) ? stored : DEFAULT_DENSITY;
}

export interface DensityContextValue {
  density: Density;
  setDensity: (density: Density) => void;
}

export const DensityContext = createContext<DensityContextValue | null>(null);
