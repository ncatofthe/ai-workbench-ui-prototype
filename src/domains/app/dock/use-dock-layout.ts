import { useContext } from 'react';
import { DockLayoutContext } from './dock-layout-context';
import type { DockLayoutValue } from './dock-layout-context';

export function useDockLayout(): DockLayoutValue {
  const ctx = useContext(DockLayoutContext);
  if (!ctx) {
    throw new Error('useDockLayout must be used within a DockLayoutProvider');
  }
  return ctx;
}
