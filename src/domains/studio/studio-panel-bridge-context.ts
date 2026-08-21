import { createContext } from 'react';

/**
 * Two small, purely local UI signals that Chat (nested inside Workspace)
 * and Owner Inbox (nested inside Control Rail) need to coordinate,
 * without merging them into one system — see StudioPanelBridgeProvider
 * for the full rationale. Split from the provider/hook (
 * StudioPanelBridgeProvider.tsx, use-studio-panel-bridge.ts) so each
 * file exports exactly one thing and stays a clean Fast Refresh
 * boundary — see oxlint's react/only-export-components (same pattern as
 * UI-0's density-context.ts).
 */
export interface StudioPanelBridgeValue {
  draftPrefill: string | null;
  requestDraftPrefill: (text: string) => void;
  consumeDraftPrefill: () => void;

  openInboxItemId: string | null;
  requestOpenInboxItem: (itemId: string) => void;
  consumeOpenInboxItem: () => void;

  /** UI-7: Workbench Assistant's "[Open X agent]" source links → Agent Inspector. */
  openAgentId: string | null;
  requestOpenAgent: (agentId: string) => void;
  consumeOpenAgent: () => void;
}

export const StudioPanelBridgeContext = createContext<StudioPanelBridgeValue | null>(null);
