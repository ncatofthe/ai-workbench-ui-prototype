import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { StudioPanelBridgeContext } from './studio-panel-bridge-context';
import type { StudioPanelBridgeValue } from './studio-panel-bridge-context';

/**
 * Provides the cross-panel signals:
 * - "Discuss" on a decision pre-fills Chat's composer with a quoted
 *   reference instead of opening a second discussion system.
 * - "[Открыть решение]" on a chat message with an attached Owner Inbox
 *   item opens that item's real decision Drawer, instead of duplicating
 *   Owner Inbox content inside Chat.
 * - (UI-7) A Workbench Assistant answer's "[Open X agent]" source link
 *   opens that agent's real Inspector Drawer instead of Assistant
 *   duplicating Agent Flow's detail view.
 *
 * Scoped to one Studio page via StudioShell (keyed by project id). This
 * is frontend view state only — never WorkbenchDataSource data, never
 * written anywhere. The Drawer itself is a React portal (see
 * components/ui/Drawer.tsx), so it renders correctly even while Control
 * Rail is visually hidden by Focus density.
 */
export function StudioPanelBridgeProvider({ children }: { children: ReactNode }) {
  const [draftPrefill, setDraftPrefill] = useState<string | null>(null);
  const [openInboxItemId, setOpenInboxItemId] = useState<string | null>(null);
  const [openAgentId, setOpenAgentId] = useState<string | null>(null);

  const value = useMemo<StudioPanelBridgeValue>(
    () => ({
      draftPrefill,
      requestDraftPrefill: setDraftPrefill,
      consumeDraftPrefill: () => setDraftPrefill(null),
      openInboxItemId,
      requestOpenInboxItem: setOpenInboxItemId,
      consumeOpenInboxItem: () => setOpenInboxItemId(null),
      openAgentId,
      requestOpenAgent: setOpenAgentId,
      consumeOpenAgent: () => setOpenAgentId(null),
    }),
    [draftPrefill, openInboxItemId, openAgentId],
  );

  return <StudioPanelBridgeContext.Provider value={value}>{children}</StudioPanelBridgeContext.Provider>;
}
