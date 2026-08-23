import { useContext } from 'react';
import { ShellSelectionContext } from './shell-selection-context';
import type { ShellSelectionValue } from './shell-selection-context';

export function useShellSelection(): ShellSelectionValue {
  const ctx = useContext(ShellSelectionContext);
  if (!ctx) {
    throw new Error('useShellSelection must be used within a ShellSelectionProvider');
  }
  return ctx;
}
