import { createContext } from 'react';
import type { OpenSurfaceRequest } from '../../contracts/open-surface';

/**
 * Cross-panel UI signals that Chat, Workbench Assistant, and other Studio
 * surfaces need to coordinate without merging into one system — see
 * StudioPanelBridgeProvider for the full rationale. Split from the
 * provider/hook (StudioPanelBridgeProvider.tsx, use-studio-panel-
 * bridge.ts) so each file exports exactly one thing and stays a clean
 * Fast Refresh boundary — see oxlint's react/only-export-components (same
 * pattern as UI-0's density-context.ts).
 *
 * Gate I UI Architecture Contract Block: `openInboxItemId`/`openAgentId`
 * (UI-7/UI-8, two bespoke per-target fields) were replaced by the generic
 * `openSurfaceRequest` (see contracts/open-surface.ts, Part J) — one seam
 * for every current and future openable surface, not one field per
 * target.
 */
export interface StudioPanelBridgeValue {
  draftPrefill: string | null;
  requestDraftPrefill: (text: string) => void;
  consumeDraftPrefill: () => void;

  openSurfaceRequest: OpenSurfaceRequest | null;
  requestOpenSurface: (request: OpenSurfaceRequest) => void;
  consumeOpenSurface: () => void;
}

export const StudioPanelBridgeContext = createContext<StudioPanelBridgeValue | null>(null);
