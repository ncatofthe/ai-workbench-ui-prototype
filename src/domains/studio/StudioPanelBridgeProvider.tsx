import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { OpenSurfaceRequest } from '../../contracts/open-surface';
import { StudioPanelBridgeContext } from './studio-panel-bridge-context';
import type { StudioPanelBridgeValue } from './studio-panel-bridge-context';

/**
 * Provides the cross-panel signals:
 * - "Discuss" on a decision pre-fills Chat's composer with a quoted
 *   reference instead of opening a second discussion system.
 * - `openSurfaceRequest` (Gate I, replaces UI-7/UI-8's separate
 *   `openInboxItemId`/`openAgentId`) — a generic "open this surface's
 *   real detail view" signal any component can emit without knowing who
 *   currently owns that surface or where it's docked. See
 *   contracts/open-surface.ts.
 *
 * Scoped to one Studio page via StudioShell (keyed by project id). This
 * is frontend view state only — never WorkbenchDataSource data, never
 * written anywhere. The Drawer itself is a React portal (see
 * components/ui/Drawer.tsx), so it renders correctly even while a panel
 * is visually hidden by Focus density.
 */
export function StudioPanelBridgeProvider({ children }: { children: ReactNode }) {
  const [draftPrefill, setDraftPrefill] = useState<string | null>(null);
  const [openSurfaceRequest, setOpenSurfaceRequest] = useState<OpenSurfaceRequest | null>(null);

  const value = useMemo<StudioPanelBridgeValue>(
    () => ({
      draftPrefill,
      requestDraftPrefill: setDraftPrefill,
      consumeDraftPrefill: () => setDraftPrefill(null),
      openSurfaceRequest,
      requestOpenSurface: setOpenSurfaceRequest,
      consumeOpenSurface: () => setOpenSurfaceRequest(null),
    }),
    [draftPrefill, openSurfaceRequest],
  );

  return <StudioPanelBridgeContext.Provider value={value}>{children}</StudioPanelBridgeContext.Provider>;
}
