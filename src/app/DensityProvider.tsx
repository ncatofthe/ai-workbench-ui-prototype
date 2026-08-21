import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { DENSITY_STORAGE_KEY, DensityContext, readInitialDensity } from './density-context';
import type { Density } from './density-context';

export function DensityProvider({ children }: { children: ReactNode }) {
  const [density, setDensity] = useState<Density>(readInitialDensity);

  useEffect(() => {
    window.localStorage.setItem(DENSITY_STORAGE_KEY, density);
  }, [density]);

  return <DensityContext.Provider value={{ density, setDensity }}>{children}</DensityContext.Provider>;
}
