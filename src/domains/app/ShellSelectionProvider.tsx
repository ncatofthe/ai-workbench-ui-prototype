import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ShellSelectionContext } from './shell-selection-context';
import type { ShellSelectionState, ShellSelectionValue } from './shell-selection-context';

/**
 * Clears selection state on every navigation (path OR query string —
 * `/studio?project=A` → `/studio?project=B` must not carry A's selected
 * agent into B's context). Components that have a real, current selection
 * (Workspace's active tab, AgentFlowBand's open Inspector) republish it
 * on their own next render — see their `publish()` calls. Nothing here
 * ever originates a value; it only relays what a real component reports.
 */
export function ShellSelectionProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [state, setState] = useState<ShellSelectionState>({});

  useEffect(() => {
    setState({});
  }, [location.pathname, location.search]);

  const publish = useCallback((partial: Partial<ShellSelectionState>) => {
    setState((current) => ({ ...current, ...partial }));
  }, []);

  const value = useMemo<ShellSelectionValue>(() => ({ ...state, publish }), [state, publish]);

  return <ShellSelectionContext.Provider value={value}>{children}</ShellSelectionContext.Provider>;
}
