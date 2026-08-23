import { createContext } from 'react';
import type { SelectedEntityRef } from '../../contracts/chat-context';

/**
 * The "what is currently visible/selected" half of ChatContextEnvelope
 * (see use-chat-context.ts) — the part no route-level query can answer by
 * itself, because it depends on which inspector is open or which
 * Workspace tab is active *right now*, deep inside whatever page is
 * mounted. Route/project context (the other half) comes directly from
 * `react-router` + `useProjectQuery` — no shared state needed for that.
 *
 * ShellSelectionProvider (this context's provider) clears all of this on
 * every navigation, so nothing here can leak a stale selection from a
 * project/route the user has since left — see that file for why.
 */
export interface ShellSelectionState {
  readonly selectedEntity?: SelectedEntityRef;
  readonly visibleInspector?: string;
  readonly workspaceSurface?: string;
  readonly activeFilters?: Readonly<Record<string, string>>;
}

export interface ShellSelectionValue extends ShellSelectionState {
  readonly publish: (partial: Partial<ShellSelectionState>) => void;
}

export const ShellSelectionContext = createContext<ShellSelectionValue | null>(null);
