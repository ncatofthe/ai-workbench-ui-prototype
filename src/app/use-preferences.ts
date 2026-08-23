import { useContext } from 'react';
import { PreferencesContext } from './preferences-context';
import type { PreferencesContextValue } from './preferences-context';

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return ctx;
}
